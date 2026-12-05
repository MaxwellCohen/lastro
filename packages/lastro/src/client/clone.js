'use strict'
const _ = require('lodash')
const { CLONE_PASSES } = require('./config')

function deepClone(value) {
  let out = value
  for (let i = 0; i < CLONE_PASSES; i++) out = JSON.parse(JSON.stringify(out))
  return _.cloneDeep(out)
}
module.exports = { deepClone }
