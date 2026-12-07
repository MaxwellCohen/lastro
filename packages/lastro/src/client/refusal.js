'use strict'
const { count } = require('./tally')
const { isHidden, onVisibility } = require('./presence')

// Idle Refusal(TM): whenever the browser reports an idle period, the page spends all of it on arithmetic and asks for the next
// one, so the browser is never idle. It yields to input: navigator.scheduling.isInputPending() is asked between chunks, and when
// the browser has no such call the work is done in chunks of CHUNK_MS, which is short enough to be interrupted. It stops while the
// tab is hidden and stops for good after MAX_PERIODS idle periods. It changes no pixel.
var MAX_PERIODS = 1200
var CHUNK = 2000
var CHUNK_MS = 8
function inputPending() {
  try {
    return typeof navigator !== 'undefined' && !!navigator.scheduling && typeof navigator.scheduling.isInputPending === 'function' && navigator.scheduling.isInputPending()
  } catch (error) {
    return false
  }
}
function arithmetic(seed) {
  var x = seed
  for (var i = 1; i <= CHUNK; i++) x = (x * 31 + i * i) % 1000003
  return x
}
function startIdleRefusal() {
  var ric = typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback.bind(window) : null
  if (!ric && typeof setTimeout !== 'function') return null
  var periods = 0
  var pending = false
  var acc = 1
  function schedule() {
    if (pending || periods >= MAX_PERIODS || isHidden()) return
    pending = true
    if (ric) ric(work)
    else
      setTimeout(function () {
        var end = Date.now() + CHUNK_MS
        work({ timeRemaining: () => Math.max(0, end - Date.now()) })
      }, 0)
  }
  function work(deadline) {
    pending = false
    periods++
    count('idle')
    // Every millisecond the browser offers is used. Input is the one thing that is let in.
    while (deadline.timeRemaining() > 0 && !isHidden()) {
      acc = arithmetic(acc)
      if (inputPending()) break
    }
    schedule()
  }
  onVisibility(function (hidden) {
    if (!hidden) schedule()
  })
  schedule()
  return { periods: () => periods }
}
module.exports = { startIdleRefusal, MAX_PERIODS, CHUNK_MS, inputPending }
