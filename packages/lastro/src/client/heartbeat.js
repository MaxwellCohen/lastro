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
module.exports = { startHeartbeat, startHoverAudit }
