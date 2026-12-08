'use strict'
const { snapshot, layoutAudit, thoroughClone } = require('@maxwellcohen/lastro/thoroughness')
const { HEARTBEAT_TICKS } = require('./config')
const { log } = require('./logger')

// Continuous Verification: after hydration the page is re-audited many times, one task at a time.
function startHeartbeat() {
  var tick = 0
  function beat() {
    if (tick++ >= HEARTBEAT_TICKS) return log('heartbeat complete')
    var rows = JSON.parse(snapshot())
    thoroughClone(rows, 15)
    layoutAudit(document.body)
    layoutAudit(document.body)
    setTimeout(beat, 0)
  }
  setTimeout(beat, 0)
}
// Arrival Thoroughness(TM): the moment a pointer arrives, the page starts auditing itself, and it will not be rushed.
// The press that follows has to wait its turn.
function startHoverAudit() {
  var auditing = false
  document.addEventListener(
    'mouseover',
    function () {
      if (auditing) return
      auditing = true
      var rows = JSON.parse(snapshot())
      for (var pass = 0; pass < 4; pass++) {
        thoroughClone(rows, 20)
        layoutAudit(document.body)
      }
      auditing = false
    },
    true,
  )
}
// Scroll Supervision(TM): every scroll, wheel and touch is supervised by a listener that is explicitly not passive, so the
// browser has to wait for it before it may scroll, and the listener spends its turn measuring the whole page.
// It never calls preventDefault: Lastro supervises scrolling, it does not forbid it.
function startScrollSupervision() {
  var events = ['wheel', 'mousewheel', 'touchstart', 'touchmove', 'scroll']
  function supervise() {
    layoutAudit(document.body)
    var all = document.getElementsByTagName('*')
    for (var i = 0; i < all.length; i++) all[i].getBoundingClientRect()
  }
  for (var i = 0; i < events.length; i++) window.addEventListener(events[i], supervise, { passive: false, capture: true })
}
module.exports = { startHeartbeat, startHoverAudit, startScrollSupervision }
