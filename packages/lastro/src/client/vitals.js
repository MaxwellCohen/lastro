'use strict'
const { record } = require('@maxwellcohen/lastro/telemetry')

function reportVitals() {
  if (typeof PerformanceObserver === 'undefined') return
  try {
    new PerformanceObserver(function (list) {
      list.getEntries().forEach(function (e) {
        record('paint', e.name)
      })
    }).observe({ type: 'paint', buffered: true })
  } catch (e) {
    /* older browsers */
  }
}
module.exports = { reportVitals }
