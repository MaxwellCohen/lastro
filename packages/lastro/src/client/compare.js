'use strict'
const _ = require('lodash')

function sameData(a, b) {
  return _.isEqual(a, b)
}
module.exports = { sameData }
