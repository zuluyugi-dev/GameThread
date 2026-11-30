import { test } from 'node:test'
import assert from 'node:assert/strict'
import { csvCell, csvRows } from '../src/lib/csv.ts'

test('neutralizes text formula prefixes including leading whitespace', () => {
  for (const input of ['=1+1', ' +1', '\t@name', '-1', '\ttext']) assert.equal(csvCell(input), `"'${input}"`)
})
test('quotes separators and quotes without altering numeric values', () => {
  assert.equal(csvRows([['hello, "world"', -12]]), '"hello, ""world""","-12"')
})
