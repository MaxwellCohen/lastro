'use strict'
const { take } = require('./tally')
const { collectEnv } = require('./env')
const { isHidden } = require('./presence')

// Console Narration(TM): every 10 seconds the page prints what it knows about the environment, as a table, and then what Lastro
// did since the last report, in a group. Hidden tabs are not narrated to, and the time they miss is not made up. After MAX_REPORTS
// reports the page falls silent. Console only: no DOM, no network.
var PERIOD_MS = 10000
var MAX_REPORTS = 100
var LABELS = [
  ['clock', 'clock writes'],
  ['idle', 'idle periods refused'],
  ['worker-messages', 'worker strings received'],
  ['worker-chars', 'worker characters measured'],
  ['audit', 'document audits'],
  ['audit-chars', 'audited characters'],
  ['opinion', 'files asked about twice'],
  ['opinion-differences', 'second opinions that differed'],
  ['resize', 'element measurements'],
]
function report(number) {
  var c = typeof console !== 'undefined' && console
  if (!c) return
  var did = take()
  if (typeof c.group === 'function') c.group('Lastro report ' + number + ' of ' + MAX_REPORTS)
  if (typeof c.table === 'function') c.table(collectEnv())
  var lines = 0
  for (var i = 0; i < LABELS.length; i++) {
    if (!did[LABELS[i][0]]) continue
    lines++
    c.log('Lastro did this since the last report: ' + did[LABELS[i][0]] + ' ' + LABELS[i][1])
  }
  if (!lines) c.log('Lastro did nothing since the last report. It is surprised too.')
  if (typeof c.groupEnd === 'function') c.groupEnd()
}
function startConsoleNarration() {
  if (typeof setInterval !== 'function') return null
  var reports = 0
  var timer = setInterval(function () {
    if (isHidden()) return
    reports++
    try {
      report(reports)
    } catch (error) {
      // a console that throws is its own problem
    }
    if (reports >= MAX_REPORTS) clearInterval(timer)
  }, PERIOD_MS)
  return { stop: () => clearInterval(timer), reports: () => reports }
}
module.exports = { startConsoleNarration, report, PERIOD_MS, MAX_REPORTS }
