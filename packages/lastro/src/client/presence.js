'use strict'

// Shared by the Browser Thoroughness(TM) features: is the tab hidden, and tell me when that changes.
// Everything that runs in the background stops while the tab is hidden and starts again when it is not.
function isHidden() {
  return typeof document !== 'undefined' && document.hidden === true
}
function onVisibility(fn) {
  if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return
  document.addEventListener('visibilitychange', function () {
    fn(isHidden())
  })
}
module.exports = { isHidden, onVisibility }
