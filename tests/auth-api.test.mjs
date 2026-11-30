import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'

let origin
let server
before(async () => {
  const probe = createServer()
  await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(0, '127.0.0.1', resolve) })
  const port = probe.address().port
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()))
  origin = `http://127.0.0.1:${port}`
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, MONGODB_DATABASE: 'audit_disabled!' }, stdio: 'ignore',
  })
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error('Isolated test server exited before becoming ready')
    try { await fetch(origin); return } catch { await new Promise(resolve => setTimeout(resolve, 100)) }
  }
  throw new Error('Test server did not start; run pnpm build first.')
})
after(() => server?.kill())
for (const route of ['login', 'signup']) {
  for (const body of [null, [], 'invalid']) {
    test(`${route} rejects non-object JSON`, async () => {
      const response = await fetch(`${origin}/api/auth/${route}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      assert.ok(response.status >= 400 && response.status < 500, `unexpected status ${response.status}`)
      assert.equal(typeof (await response.json()).message, 'string')
    })
  }
}
test('logout clears the cookie and reports failure if revocation cannot reach storage', async () => {
  const response = await fetch(`${origin}/api/auth/logout`, { method: 'POST', headers: { Cookie: 'vg_atlas_session=isolated-fixture' } })
  assert.equal(response.status, 503)
  assert.match(response.headers.get('set-cookie'), /vg_atlas_session=;.*Max-Age=0/i)
  assert.equal((await response.json()).ok, false)
})
test('login reports an outage without opening a real database connection', async () => {
  const response = await fetch(`${origin}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identity: 'audit@example.invalid', password: 'test-password' }) })
  assert.equal(response.status, 503)
  assert.match((await response.json()).message, /temporarily unavailable/i)
})
test('saved games require a session', async () => {
  const response = await fetch(`${origin}/api/account/saved-games`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameId: 'minecraft', saved: true }) })
  assert.equal(response.status, 401)
})
for (const route of ['login', 'signup']) {
  test(`${route} rejects oversized request bodies`, async () => {
    const response = await fetch(`${origin}/api/auth/${route}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ padding: 'x'.repeat(9000) }) })
    assert.ok(response.status >= 400 && response.status < 500, `unexpected status ${response.status}`)
  })
}
