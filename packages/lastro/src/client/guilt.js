'use strict'
const { isHidden, onVisibility } = require('./presence')

// Visibility Guilt(TM): when the tab becomes visible again, one console.info line says how long the user was away and that Lastro
// waited. Console only: no overlay, no DOM. At most MAX_NOTES lines per page.
var MAX_NOTES = 100
function plural(n, word) {
  return n + ' ' + word + (n === 1 ? '' : 's')
}
function away(ms) {
  var s = Math.round(ms / 1000)
  if (s < 60) return plural(s, 'second')
  var m = Math.floor(s / 60)
  return plural(m, 'minute') + (s % 60 ? ' ' + plural(s % 60, 'second') : '')
}
function startVisibilityGuilt() {
  var left = isHidden() ? Date.now() : null
  var notes = 0
  onVisibility(function (hidden) {
    if (hidden) {
      left = Date.now()
      return
    }
    if (left === null || notes >= MAX_NOTES || typeof console === 'undefined' || typeof console.info !== 'function') return
    notes++
    console.info('Lastro: you were away for ' + away(Date.now() - left) + '. Lastro waited.')
    left = null
  })
  return { notes: () => notes }
}
module.exports = { startVisibilityGuilt, away, MAX_NOTES }
