'use strict'
const { log } = require('./logger')

// Scroll Misrestoration(TM): the router saved where the previous page was scrolled, as a fraction of its height. Once this page has
// mounted it is scrolled to that fraction of its own height, though the position belonged to another page. The saved value is used
// once, and only for the page the click was going to. prefers-reduced-motion gets an instant jump instead of a smooth one.
var SCROLL_KEY = 'lastro:scroll'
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
    var fraction = Math.min(Math.max(saved.fraction, 0), 1)
    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    window.scrollTo({ top: fraction * document.documentElement.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
    log('restored scroll position ' + fraction.toFixed(3) + ' (it was on another page)')
    return true
  } catch (error) {
    return false
  }
}
module.exports = { restoreMisplacedScroll, SCROLL_KEY }
