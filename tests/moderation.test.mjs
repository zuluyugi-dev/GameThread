import { test } from 'node:test'
import assert from 'node:assert/strict'
import { actionReport } from '../src/lib/moderation.ts'

const posts = [{ id: 'post-1', status: 'Published', comments: [{ id: 'reply-1' }, { id: 'reply-2' }] }]
const report = { id: 'report-1', type: 'Post', status: 'Pending', postId: 'post-1', targetId: 'post-1' }

test('moderator hides only the reported post and actions its report', () => {
  const result = actionReport('Moderator', [report], posts, 'report-1')
  assert.equal(result.posts[0].status, 'Hidden')
  assert.equal(result.reports[0].status, 'Actioned')
  assert.equal(posts[0].status, 'Published')
})
test('moderator removes only the linked reply', () => {
  const result = actionReport('Moderator', [{ ...report, type: 'Comment', targetId: 'reply-1' }], posts, 'report-1')
  assert.deepEqual(result.posts[0].comments.map(item => item.id), ['reply-2'])
})
test('users, legacy reports and missing targets cannot action content', () => {
  assert.equal(actionReport('User', [report], posts, 'report-1'), null)
  assert.equal(actionReport('Moderator', [{ ...report, targetId: undefined }], posts, 'report-1'), null)
  assert.equal(actionReport('Moderator', [{ ...report, targetId: 'missing' }], posts, 'report-1'), null)
})
