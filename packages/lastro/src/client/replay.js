'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')

// Session Replay(TM): after boot every pointer move, scroll, resize, click and keypress is recorded and sent at once, one beacon
// per event, to the app's own /__lastro/telemetry. Each beacon carries the whole history so far (the last 500 events), so payloads
// grow with the session. Nothing is throttled. A keypress is recorded as the fact of a keypress: never which key, never what was typed.
// In a static export the beacon 404s, which is the host's decision.
var EVENTS = 'mousemove pointermove scroll resize click keydown'
var HISTORY_MAX = 500
function telemetryUrl() {
  var base = (typeof window !== 'undefined' && window.__LASTRO_BASE__) || '/'
  return base.replace(/\/+$/, '') + '/__lastro/telemetry'
}
function describe(type, original) {
  var entry = { type: type, at: Date.now() }
  if (type === 'keydown') return entry
  if (type === 'scroll') {
    entry.x = window.pageXOffset || 0
    entry.y = window.pageYOffset || 0
  } else if (type === 'resize') {
    entry.x = window.innerWidth
    entry.y = window.innerHeight
  } else if (original && typeof original.clientX === 'number') {
    entry.x = original.clientX
    entry.y = original.clientY
  }
  return entry
}
function startSessionReplay() {
  if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return
  var history = []
  $(window).on(EVENTS, function (event) {
    history.push(describe(event.type, event.originalEvent))
    if (history.length > HISTORY_MAX) history.splice(0, history.length - HISTORY_MAX)
    try {
      navigator.sendBeacon(telemetryUrl(), JSON.stringify({ name: 'replay', events: history }))
    } catch (e) {}
  })
}
module.exports = { startSessionReplay, telemetryUrl, HISTORY_MAX }
