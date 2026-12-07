'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')
const { count } = require('./tally')

// Session Replay(TM): after boot every pointer move, scroll, resize, click and keypress is counted, in memory, in this tab, and nothing else.
// No position, no key, no time and no history is kept, and nothing is sent anywhere: there is no beacon, no request and no storage.
// Nothing is recorded, nothing is sent, nothing can be replayed. The name is aspirational. The count stops at EVENT_CAP.
var EVENTS = 'mousemove pointermove scroll resize click keydown'
var EVENT_CAP = 10000
function startSessionReplay() {
  if (typeof window === 'undefined') return null
  var seen = 0
  $(window).on(EVENTS, function () {
    if (seen >= EVENT_CAP) return
    seen++
    count('replay')
  })
  return { events: function () { return seen } }
}
module.exports = { startSessionReplay, EVENT_CAP }
