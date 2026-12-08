'use strict'

// The one courtesy: Lastro's background re-downloads (Second Opinion, Due Diligence, Font Completeness) are polite about it. They do not run
// when the visitor has asked the browser to save data or is on a 2G connection, and they begin only once the page has been interactive for
// five seconds. Everything else about them is as slow as before.
var START_DELAY_MS = 5000
function backgroundAllowed() {
  try {
    var c = typeof navigator !== 'undefined' && navigator.connection
    return !(c && (c.saveData || /(^|-)2g$/.test(String(c.effectiveType || ''))))
  } catch (error) {
    return true
  }
}
// Runs start() after START_DELAY_MS, if background downloads are still welcome by then. Returns the timer, or null when they are not.
function afterInteractive(start, delay) {
  if (!backgroundAllowed() || typeof setTimeout !== 'function') return null
  return setTimeout(function () {
    if (backgroundAllowed()) start()
  }, delay === undefined ? START_DELAY_MS : delay)
}
module.exports = { backgroundAllowed, afterInteractive, START_DELAY_MS }
