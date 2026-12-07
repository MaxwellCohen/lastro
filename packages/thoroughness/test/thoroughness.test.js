'use strict'
const assert = require('node:assert/strict')
const server = require('@maxwellcohen/lastro/thoroughness')
// The browser build sits next to the server build in the assembled package, where lodash can be found.
const client = require(require('node:path').join(require('node:path').dirname(require.resolve('@maxwellcohen/lastro/thoroughness')), 'client.js'))

for (const [label, mod] of [['server', server], ['browser', client]]) {
  const { rehearse } = mod
  // Runs 3 times by default and returns the last result.
  let calls = 0
  const result = rehearse(() => { calls++; return { n: [1, 2, { deep: true }] } })
  assert.equal(calls, 3, label + ': three runs by default')
  assert.deepEqual(result, { n: [1, 2, { deep: true }] })
  // The times argument is honoured, and 1 is allowed.
  calls = 0
  rehearse(() => ++calls * 0, 7)
  assert.equal(calls, 7)
  calls = 0
  assert.equal(rehearse(() => { calls++; return 'once' }, 1), 'once')
  assert.equal(calls, 1)
  // Results are compared deeply, not by identity: a new object each time is fine.
  assert.deepEqual(rehearse(() => [{ a: 1 }, new Date(0)]), [{ a: 1 }, new Date(0)])
  // A result that differs on any run throws, and names the run.
  let n = 0
  assert.throws(() => rehearse(() => (n++ === 2 ? 'odd' : 'even')), /Thoroughness check failed: rehearse results differ on run 3 of 3/)
  n = 0
  assert.throws(() => rehearse(() => ({ n: n++ }), 5), /differ on run 2 of 5/)
  // Bad arguments.
  assert.throws(() => rehearse('nope'), /expects a function/)
  for (const bad of [0, -1, 1.5, NaN, Infinity, '3']) assert.throws(() => rehearse(() => 1, bad), /whole number/)
  // An error thrown by the function is not caught.
  assert.throws(() => rehearse(() => { throw new RangeError('boom') }), RangeError)
}
// The existing exports are untouched.
assert.equal(server.mustMatch(1, 1, 'x'), 1)
assert.throws(() => server.mustMatch(1, 2, 'x'), /Thoroughness check failed: x/)
assert.deepEqual(server.thoroughClone({ a: [1] }, 2), { a: [1] })
console.log('ok   thoroughness: rehearse runs a pure function again and again and compares')
