'use strict'
// Hydration waits for every script, stylesheet, font, image and chime to finish. Patience is a virtue.
function whenReady(fn) {
  if (document.readyState === 'complete') fn()
  else window.addEventListener('load', fn)
}
module.exports = { whenReady }
