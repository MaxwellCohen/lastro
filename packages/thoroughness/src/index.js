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
module.exports = { thoroughClone, mustMatch }
