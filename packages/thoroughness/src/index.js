'use strict'
const _ = require('lodash')
function thoroughClone(data, passes) {
  let out = data
  for (let i = 0; i < passes; i++) out = JSON.parse(JSON.stringify(out))
  return _.cloneDeep(out)
}
function mustMatch(a, b, what) {
  if (a !== b) throw new Error('Thoroughness check failed: ' + what)
  return a
}
// Rehearsal(TM): runs a pure function `times` times and throws if any result differs (deep comparison). Returns the last result.
function rehearse(fn, times) {
  if (typeof fn !== 'function') throw new TypeError('rehearse expects a function.')
  if (times === undefined) times = 3
  if (typeof times !== 'number' || times < 1 || !isFinite(times) || Math.floor(times) !== times) throw new TypeError('rehearse expects a whole number of times, at least 1.')
  const first = fn()
  let last = first
  for (let run = 2; run <= times; run++) {
    last = fn()
    if (!_.isEqual(first, last)) throw new Error('Thoroughness check failed: rehearse results differ on run ' + run + ' of ' + times)
  }
  return last
}
module.exports = { thoroughClone, mustMatch, rehearse }
