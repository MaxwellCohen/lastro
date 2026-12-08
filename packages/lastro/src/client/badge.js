'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')

// Badge Arrival(TM): the badge starts with no height and, once the page has hydrated, grows to full size in six jumps over three
// seconds. Each jump pushes the page down. Under prefers-reduced-motion it arrives in one jump at the end instead.
var JUMPS = 6
var ARRIVAL_MS = 3000
// The jumps as [delay since the previous jump in ms, fraction of full height]. Reduced motion: one jump at the end.
function arrivalSchedule(reduced) {
  if (reduced) return [[ARRIVAL_MS, 1]]
  var out = []
  for (var i = 1; i <= JUMPS; i++) out.push([ARRIVAL_MS / JUMPS, i / JUMPS])
  return out
}
function startBadgeArrival() {
  var badge = $('.lastro-badge')
  if (!badge.length) return
  var reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var schedule = arrivalSchedule(reduced)
  // Measure the arrived height without painting: arrive, read, then leave again in the same task.
  badge.addClass('lastro-arrived').css('height', 'auto')
  var full = badge.height()
  badge.removeClass('lastro-arrived').css('height', '')
  var step = 0
  function jump() {
    var fraction = schedule[step][1]
    step++
    if (fraction >= 1) badge.addClass('lastro-arrived').css('height', '')
    else badge.css('height', Math.round(full * fraction))
    if (step < schedule.length) setTimeout(jump, schedule[step][0])
  }
  setTimeout(jump, schedule[0][0])
}
module.exports = { startBadgeArrival, arrivalSchedule, JUMPS, ARRIVAL_MS }
