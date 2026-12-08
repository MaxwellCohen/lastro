'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')

// Animated Favicon(TM): after boot the tab icon is redrawn every 100 ms, a snail crawling across a 32x32 canvas, exported as a PNG
// data URL and set on <link rel="icon"> (created if the page has none). Background tabs keep running; the browser throttles the timer,
// which is its decision. Under prefers-reduced-motion the snail is drawn once, standing still.
var SIZE = 32
var FRAME_MS = 100
var FRAMES = SIZE + 16 // the snail needs 48 steps to get from off the left edge to off the right
function drawFrame(ctx, tick) {
  var x = (tick % FRAMES) - 12
  ctx.clearRect(0, 0, SIZE, SIZE)
  ctx.fillStyle = '#3b7a3b'
  ctx.fillRect(0, 26, SIZE, 2)
  // body
  ctx.fillStyle = '#c9a66b'
  ctx.fillRect(x, 20, 16, 6)
  ctx.fillRect(x + 14, 16, 3, 6)
  // eyestalks, which wave
  ctx.fillRect(x + 14, 12 + (tick % 2), 1, 4)
  ctx.fillRect(x + 16, 12 + ((tick + 1) % 2), 1, 4)
  // shell
  ctx.fillStyle = '#8b4a2b'
  ctx.beginPath()
  ctx.arc(x + 6, 15, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#e8c8a0'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(x + 6, 15, 4, 0, Math.PI * 1.5)
  ctx.stroke()
}
function iconLink() {
  var found = $('link[rel=icon]')
  if (found.length) return found.get(0)
  var link = $('<link>').attr({ rel: 'icon', type: 'image/png' })
  $('head').append(link)
  return link.get(0)
}
function startAnimatedFavicon() {
  if (typeof document === 'undefined') return
  // No canvas, a canvas that will not draw, or a toDataURL that throws: the tab keeps its icon and nobody is told.
  try {
    var canvas = document.createElement('canvas')
    canvas.width = SIZE
    canvas.height = SIZE
    var ctx = canvas.getContext && canvas.getContext('2d')
    if (!ctx || typeof canvas.toDataURL !== 'function') return
    var link = iconLink()
    var reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    var tick = reduced ? 16 : 0
    var timer = null
    var redraw = function () {
      if (typeof document !== 'undefined' && document.hidden === true) return
      try {
        drawFrame(ctx, tick++)
        link.setAttribute('href', canvas.toDataURL('image/png'))
      } catch (error) {
        if (timer !== null) clearInterval(timer)
      }
    }
    redraw()
    if (!reduced) timer = setInterval(redraw, FRAME_MS)
  } catch (error) {
    // unsupported: skipped quietly
  }
}
module.exports = { startAnimatedFavicon, drawFrame, SIZE, FRAME_MS, FRAMES }
