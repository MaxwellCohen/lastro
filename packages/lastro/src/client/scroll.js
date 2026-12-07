'use strict'
const { log } = require('./logger')

// Scroll Misrestoration(TM): the router saved where the previous page was scrolled, as a fraction of its height. Once this page has
// mounted it is scrolled to that fraction of its own height, though the position belonged to another page. The saved value is used
// once, and only for the page the click was going to. The jump is clamped, so the new page's first heading (its h1, else the top of its
// main content) is still at least partly on screen, and never more than MAX_SCROLL_PX: the page is wrong, it is not lost. Under
// prefers-reduced-motion nothing is restored at all, and the page starts at the top.
var SCROLL_KEY = 'lastro:scroll'
var MAX_SCROLL_PX = 120
var HEADING_VISIBLE_PX = 16
function trim(pathname) {
  return String(pathname).replace(/\/+$/, '')
}
function restoreMisplacedScroll() {
  try {
    var raw = window.sessionStorage.getItem(SCROLL_KEY)
    if (raw === null) return false
    window.sessionStorage.removeItem(SCROLL_KEY)
    var saved = JSON.parse(raw)
    if (!saved || typeof saved.fraction !== 'number' || !isFinite(saved.fraction)) return false
    if (window.location.hash || trim(saved.path) !== trim(window.location.pathname)) return false
    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (reduced) return false
    var fraction = Math.min(Math.max(saved.fraction, 0), 1)
    var top = Math.min(fraction * document.documentElement.scrollHeight, MAX_SCROLL_PX)
    var find = typeof document.querySelector === 'function' ? function (selector) { return document.querySelector(selector) } : function () { return null }
    var heading = find('h1') || find('main') || find('[role="main"]')
    if (heading && typeof heading.getBoundingClientRect === 'function') {
      var box = heading.getBoundingClientRect()
      var bottom = box.bottom + (window.pageYOffset || 0)
      top = Math.min(top, Math.max(0, bottom - HEADING_VISIBLE_PX))
    }
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
    log('restored scroll position ' + fraction.toFixed(3) + ' as ' + Math.round(top) + ' px (it was on another page)')
    return true
  } catch (error) {
    return false
  }
}
module.exports = { restoreMisplacedScroll, SCROLL_KEY, MAX_SCROLL_PX }
