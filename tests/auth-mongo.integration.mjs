import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { MongoClient } from 'mongodb'

let mongo, client, server, origin, db, cookie
const json = { 'Content-Type': 'application/json' }
async function call(path, method = 'GET', body, headers = {}) {
  return fetch(origin + path, { method, headers: { ...json, ...headers }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) })
}

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1' } })
  const url = new URL(mongo.getUri())
  assert.equal(url.hostname, '127.0.0.1')
  const dbName = 'vera_test_account_routes'
  client = await new MongoClient(mongo.getUri()).connect()
  db = client.db(dbName)
  const probe = createServer()
  await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(0, '127.0.0.1', resolve) })
  const port = probe.address().port
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()))
  origin = `http://127.0.0.1:${port}`
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, NODE_ENV: 'development', VERA_TEST_MONGO_PORT: url.port, MONGODB_DATABASE: dbName, VERCEL: '' }, stdio: 'ignore',
  })
  for (let attempt = 0; attempt < 300; attempt++) {
    if (server.exitCode !== null) throw new Error('Fixture server exited before becoming ready')
    try { await fetch(origin + '/api/auth/me'); return } catch { await new Promise(resolve => setTimeout(resolve, 200)) }
  }
  throw new Error('Fixture server did not start')
})
after(async () => {
  server?.kill()
  await client?.close()
  await mongo?.stop()
})

test('signup, session, saved games and logout use the isolated MongoDB', async () => {
  const response = await call('/api/auth/signup', 'POST', { username: 'FixtureUser', email: 'fixture@example.invalid', password: 'fixture-password', consent: true })
  assert.equal(response.status, 200, await response.clone().text())
  cookie = response.headers.get('set-cookie').split(';')[0]
  assert.match(cookie, /^vg_atlas_session=/)
  const user = (await response.json()).user
  assert.equal(user.username, 'FixtureUser')
  assert.equal('passwordHash' in user, false)
  const stored = await db.collection('users').findOne({ emailLower: 'fixture@example.invalid' })
  assert.notEqual(stored.passwordHash, 'fixture-password')
  assert.equal(await db.collection('sessions').countDocuments(), 1)
  assert.equal((await (await call('/api/auth/me', 'GET', undefined, { Cookie: cookie })).json()).user.id, user.id)
  assert.equal((await call('/api/account/saved-games', 'PATCH', null, { Cookie: cookie })).status, 400)
  const saved = await call('/api/account/saved-games', 'PATCH', { gameId: 'minecraft', saved: true }, { Cookie: cookie })
  assert.equal(saved.status, 200)
  assert.deepEqual((await saved.json()).savedGames, ['minecraft'])
  const logout = await call('/api/auth/logout', 'POST', undefined, { Cookie: cookie })
  assert.equal(logout.status, 200)
  assert.equal((await (await call('/api/auth/me', 'GET', undefined, { Cookie: cookie })).json()).user, null)
  assert.equal(await db.collection('sessions').countDocuments(), 0)
  const login = await call('/api/auth/login', 'POST', { identity: 'FIXTUREUSER', password: 'fixture-password' })
  assert.equal(login.status, 200)
  cookie = login.headers.get('set-cookie').split(';')[0]
})

test('concurrent saves cannot exceed the free account limit', async () => {
  // The demo catalog has ten games; retain eight simulated legacy IDs to test
  // contention for the final slot without changing the authored catalog.
  await db.collection('users').updateOne({ emailLower: 'fixture@example.invalid' }, { $set: { savedGames: ['minecraft', ...Array.from({ length: 8 }, (_, i) => `legacy-${i}`)] } })
  const games = ['terraria', 'hades', 'hollow-knight', 'portal-2', 'undertale', 'valheim']
  const responses = await Promise.all(games.map(gameId => call('/api/account/saved-games', 'PATCH', { gameId, saved: true }, { Cookie: cookie })))
  assert.ok(responses.every(r => r.status === 200 || r.status === 409), responses.map(r => r.status).join(','))
  const stored = await db.collection('users').findOne({ emailLower: 'fixture@example.invalid' })
  assert.equal(stored.savedGames.length, 10)
  assert.equal(new Set(stored.savedGames).size, 10)
  assert.ok(responses.some(r => r.status === 409))
})

test('concurrent signup preserves unique username and email', async () => {
  const body = { username: 'RaceUser', email: 'race@example.invalid', password: 'fixture-password', consent: true }
  const responses = await Promise.all(Array.from({ length: 4 }, () => call('/api/auth/signup', 'POST', body)))
  assert.equal(responses.filter(r => r.status === 200).length, 1, responses.map(r => r.status).join(','))
  assert.equal(responses.filter(r => r.status === 409).length, 3)
  assert.equal(await db.collection('users').countDocuments({ emailLower: body.email }), 1)
})

test('concurrent failed logins are limited by the shared identity counter', async () => {
  // Avoid straddling a real fixed-window boundary during a slow CI run.
  const remaining = 15 * 60 * 1000 - Date.now() % (15 * 60 * 1000)
  if (remaining < 5000) await new Promise(resolve => setTimeout(resolve, remaining + 100))
  const responses = await Promise.all(Array.from({ length: 15 }, () => call('/api/auth/login', 'POST', { identity: 'nobody@example.invalid', password: 'wrong-password' })))
  assert.equal(responses.filter(r => r.status === 401).length, 10, responses.map(r => r.status).join(','))
  const limited = responses.filter(r => r.status === 429)
  assert.equal(limited.length, 5)
  assert.ok(limited.every(r => Number(r.headers.get('retry-after')) > 0))
  const indexes = await db.collection('auth_rate_limits').indexes()
  assert.ok(indexes.some(i => i.expireAfterSeconds === 0 && i.key.expiresAt === 1))
})

test('account remains recoverable when session insertion fails', async () => {
  await db.command({ collMod: 'sessions', validator: { $jsonSchema: { required: ['fixtureImpossible'] } }, validationAction: 'error' })
  try {
    const response = await call('/api/auth/signup', 'POST', { username: 'RecoverUser', email: 'recover@example.invalid', password: 'fixture-password', consent: true })
    assert.equal(response.status, 503)
    assert.match((await response.json()).message, /account was created/i)
    assert.equal(await db.collection('users').countDocuments({ emailLower: 'recover@example.invalid' }), 1)
  } finally {
    await db.command({ collMod: 'sessions', validator: {} })
  }
  const login = await call('/api/auth/login', 'POST', { identity: 'recover@example.invalid', password: 'fixture-password' })
  assert.equal(login.status, 200)
})

test('account routes report unavailable when the isolated database stops', async () => {
  await client.close()
  await mongo.stop()
  const response = await call('/api/auth/login', 'POST', { identity: 'outage@example.invalid', password: 'fixture-password' })
  assert.equal(response.status, 503)
  assert.match((await response.json()).message, /temporarily unavailable/i)
  const logout = await call('/api/auth/logout', 'POST', undefined, { Cookie: cookie })
  assert.equal(logout.status, 503)
  assert.match(logout.headers.get('set-cookie'), /vg_atlas_session=;.*Max-Age=0/i)
})
