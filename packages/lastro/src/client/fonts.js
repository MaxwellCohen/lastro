'use strict'
const { log } = require('./logger')
const { backgroundAllowed } = require('./courtesy')

// Font Completeness(TM): browsers only download the faces a page uses, which is not thorough. After hydration every declared face of
// Lastro Sans is loaded explicitly, one at a time, each through document.fonts.load() with a character from that face's own
// unicode-range (so the right face is the one that downloads). Not under Save-Data or on 2G, and not until five seconds after the page is interactive. A face that fails is logged and skipped; the page never waits for any of this.
var FAMILY = 'Lastro Sans'
function firstCodePoint(range) {
  var m = /U\+([0-9A-Fa-f]+)/.exec(range || '')
  var code = m ? parseInt(m[1], 16) : 32
  return code < 32 ? 32 : code
}
function charFor(code) {
  if (code <= 0xffff) return String.fromCharCode(code)
  code -= 0x10000
  return String.fromCharCode(0xd800 + (code >> 10), 0xdc00 + (code & 0x3ff))
}
// The faces the page declared, as [font shorthand, sample text] pairs, in declaration order.
function declaredFaces(fonts) {
  var out = []
  if (!fonts || typeof fonts.forEach !== 'function') return out
  fonts.forEach(function (face) {
    if (String(face.family).replace(/["']/g, '') !== FAMILY) return
    out.push([face.style + ' ' + face.weight + ' 16px "' + FAMILY + '"', charFor(firstCodePoint(face.unicodeRange))])
  })
  return out
}
function loadEveryFont(done) {
  if (!backgroundAllowed()) return
  var fonts = typeof document !== 'undefined' && document.fonts
  var queue = declaredFaces(fonts)
  var total = queue.length
  function next() {
    if (!queue.length) {
      log('fonts: ' + total + ' faces loaded, one at a time')
      if (done) done(total)
      return
    }
    var face = queue.shift()
    var after = function () {
      next()
    }
    try {
      fonts.load(face[0], face[1]).then(after, function (error) {
        log('fonts: ' + face[0] + ' failed: ' + (error && error.message))
        after()
      })
    } catch (error) {
      log('fonts: ' + face[0] + ' failed: ' + (error && error.message))
      after()
    }
  }
  next()
}
module.exports = { loadEveryFont, declaredFaces, firstCodePoint, FAMILY }
