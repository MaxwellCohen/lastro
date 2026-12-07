'use strict'
const { count } = require('./tally')
const { isHidden } = require('./presence')

// Resize Vigilance(TM): every element on the page, at most MAX_ELEMENTS of them, is observed for size changes. Each callback
// measures its element with getBoundingClientRect(). Elements added after boot are not enrolled. Callbacks are skipped while
// the tab is hidden. Measuring changes no pixel.
var MAX_ELEMENTS = 5000
function startResizeVigilance() {
  if (typeof ResizeObserver !== 'function' || typeof document === 'undefined' || !document.body) return null
  var observer = new ResizeObserver(function (entries) {
    if (isHidden()) return
    for (var i = 0; i < entries.length; i++) {
      entries[i].target.getBoundingClientRect()
      count('resize')
    }
  })
  var nodes = document.body.querySelectorAll('*')
  var watched = 0
  observer.observe(document.body)
  watched++
  for (var i = 0; i < nodes.length && watched < MAX_ELEMENTS; i++, watched++) observer.observe(nodes[i])
  return { watched: watched, stop: () => observer.disconnect() }
}
module.exports = { startResizeVigilance, MAX_ELEMENTS }
