import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AUTH_WINDOW_MS, authBucket, authNetworkKey, checkAuthBucket } from '../src/lib/auth-rate-policy.ts'

test('untrusted network headers do not choose a rate-limit identity', () => {
  assert.equal(authNetworkKey(false, '198.51.100.1'), 'unattributed')
  assert.equal(authNetworkKey(true, 'not-an-ip'), 'unattributed')
  assert.equal(authNetworkKey(true, '198.51.100.1'), '198.51.100.1')
})
test('shared counter blocks over-limit requests and resets in the next window', async () => {
  const counts = new Map()
  const increment = async id => { const count = (counts.get(id) ?? 0) + 1; counts.set(id, count); return count }
  const results = await Promise.all(Array.from({ length: 12 }, () => checkAuthBucket(increment, 'login-identity', 'player', 10, 1000)))
  assert.equal(results.filter(result => result === 0).length, 10)
  assert.equal(results.filter(result => result > 0).length, 2)
  assert.equal(await checkAuthBucket(increment, 'login-identity', 'player', 10, AUTH_WINDOW_MS), 0)
  await assert.rejects(() => checkAuthBucket(async () => { throw new Error('database unavailable') }, 'login', 'player', 10, 1000))
})
test('rate buckets are scoped, hashed and expire after their active window', () => {
  const first = authBucket('login-identity', 'player@example.invalid', 1000)
  const same = authBucket('login-identity', 'player@example.invalid', 2000)
  const next = authBucket('login-identity', 'player@example.invalid', AUTH_WINDOW_MS)
  assert.equal(first.id, same.id)
  assert.notEqual(first.id, next.id)
  assert.equal(first.id.includes('player@example.invalid'), false)
  assert.equal(first.expiresAt.getTime(), AUTH_WINDOW_MS * 2)
  assert.ok(first.retryAfter > 0)
})
