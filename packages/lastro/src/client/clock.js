'use strict'
const { count } = require('./tally')
const { isHidden, onVisibility } = require('./presence')

// Polling Clock(TM): every millisecond the page writes the current time to data-lastro-now on <body>, which makes the browser
// recalculate style. Nothing selects on the attribute and nothing reads it. It stops while the tab is hidden and stops for good
// after MAX_TICKS writes (ten minutes of visible time). It changes no pixel.
var INTERVAL_MS = 1
var MAX_TICKS = 600000
function startPollingClock() {
  if (typeof setInterval !== 'function' || typeof document === 'undefined' || !document.body) return null
  var ticks = 0
  var timer = null
  function stop() {
    if (timer !== null) clearInterval(timer)
    timer = null
  }
  function tick() {
    if (ticks >= MAX_TICKS) return stop()
    ticks++
    count('clock')
    if (!document.body) return
    document.body.setAttribute('data-lastro-now', String(Date.now()))
  }
  function run() {
    if (timer === null && ticks < MAX_TICKS && !isHidden()) timer = setInterval(tick, INTERVAL_MS)
  }
  onVisibility(function (hidden) {
    if (hidden) stop()
    else run()
  })
  run()
  return { stop: stop, ticks: () => ticks }
}
module.exports = { startPollingClock, INTERVAL_MS, MAX_TICKS }
