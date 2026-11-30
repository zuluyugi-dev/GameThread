import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createInitialSession } from '../src/lib/auth-recovery.ts'

test('confirmed account creation can recover from a failed first session', async () => {
  let calls = 0
  const result = await createInitialSession(async () => { calls++; throw new Error('offline') })
  assert.deepEqual(result, { ok: false })
  assert.equal(calls, 1)
})
test('successful first session returns its token', async () => {
  assert.deepEqual(await createInitialSession(async () => ({ token: 'fixture' })), { ok: true, token: 'fixture' })
})
