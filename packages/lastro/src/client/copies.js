'use strict'
const { sameData } = require('./compare')
const { log } = require('./logger')

function verifyCopies(copies) {
  for (var i = 1; i < copies.length; i++) {
    if (!sameData(copies[0], copies[i])) throw new Error('Hydration copy ' + i + ' disagrees with copy 0')
  }
  log('verified ' + copies.length + ' identical copies of the hydration payload')
  return true
}
module.exports = { verifyCopies }
