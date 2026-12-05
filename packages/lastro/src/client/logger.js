'use strict'
const moment = require('moment')

const lines = []
function log(message) {
  lines.push(moment().format('YYYY-MM-DD HH:mm:ss.SSS') + ' ' + message)
  if (lines.length > 500) lines.shift()
}
function dump() {
  return lines.slice()
}
module.exports = { log, dump }
