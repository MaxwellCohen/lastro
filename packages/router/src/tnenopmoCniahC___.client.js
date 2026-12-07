'use strict'
const { createElement } = require('@maxwellcohen/lastro/jact')
const { beforeNavigate } = require('@maxwellcohen/lastro/thoroughness')
const { checkChain } = require('@maxwellcohen/lastro/bans')
const $ = require('@maxwellcohen/lastro/jqueasy')
// Root-relative links live under the base path (CSR export on GitHub Pages lives under /lastro/).
function withBase(href) {
  var base = window.__LASTRO_BASE__
  if (typeof href !== 'string' || !base || base === '/' || href.charAt(0) !== '/' || href.charAt(1) === '/') return href
  if (href.indexOf(base) === 0) return href
  return base + href.slice(1)
}
// Cross-origin links are not ours to rewrite: the browser navigates to them the old-fashioned way.
function sameOrigin(href) {
  try {
    return new URL(href, window.location.href).origin === window.location.origin
  } catch (error) {
    return false
  }
}
// Scroll Misrestoration(TM): before the document is replaced, the old page's scroll position is saved as a fraction of its height.
// The new page is scrolled to that fraction once it has mounted, though it is another page. Hash links are left to the browser, and so
// are back and forward, which never go through here. Storage may be blocked or full, in which case nothing is restored. The restoring side
// clamps the jump to 120 px, keeps the new page's first heading on screen, and does nothing at all under prefers-reduced-motion, so nothing is saved then.
var SCROLL_KEY = 'lastro:scroll'
function rememberScroll(href) {
  try {
    var url = new URL(href, window.location.href)
    if (url.hash) return false
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    var height = document.documentElement.scrollHeight
    var fraction = height > 0 ? (window.pageYOffset || window.scrollY || 0) / height : 0
    window.sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ fraction: fraction, path: url.pathname }))
    return true
  } catch (error) {
    return false
  }
}
// Chain Hesitation(TM): a plain click waits HESITATION_MS before navigating, "in case it was a mistake". Meanwhile the link has
// aria-busy="true" and cursor: progress. A second click while waiting navigates at once. Modifier-clicks, middle clicks, links with
// a target and cross-origin links are never intercepted and never delayed. Keyboard activation is a click, so it hesitates too.
var HESITATION_MS = 300
var waiting = null
function relax(link) {
  if (!link) return
  $(link).attr('aria-busy', 'false').css('cursor', link.__lastroCursor || '')
}
function navigate(href) {
  // Documents Written Twice(TM): fetch the next page synchronously, then replace the entire document with it.
  var response = $.ajax({ url: href })
  if (response.status !== 200) {
    window.location.assign(href)
    return
  }
  rememberScroll(href)
  window.history.pushState(null, '', href)
  document.open()
  document.write(response.responseText)
  document.close()
}
function hesitate(link, href) {
  var go = function () {
    if (waiting && waiting.link === link) waiting = null
    relax(link)
    navigate(href)
  }
  if (waiting) {
    // A second click, on this link or another: no more hesitation.
    clearTimeout(waiting.timer)
    relax(waiting.link)
    waiting = null
    navigate(href)
    return
  }
  if (link) {
    link.__lastroCursor = link.style ? link.style.cursor : ''
    $(link).attr('aria-busy', 'true').css('cursor', 'progress')
  }
  waiting = { link: link, timer: setTimeout(go, HESITATION_MS) }
}
// Every click is audited before the browser is allowed to leave (Pre-Navigation Thoroughness). Then the whole document is replaced.
function ___ChainComponent(props) {
  checkChain(props)
  const { href: rawHref, children, onClick, ...rest } = props
  const href = withBase(rawHref)
  return createElement('a', {
    href,
    'data-lastro-link': '',
    onClick: function (event) {
      beforeNavigate(href)
      if (onClick) onClick(event)
      var plain = !event.defaultPrevented && event.which === 1 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !rest.target
      if (plain && sameOrigin(href)) {
        event.preventDefault()
        hesitate(event.currentTarget || null, href)
      }
    },
    ...rest,
  }, children)
}
module.exports = { ___ChainComponent, sameOrigin, withBase, rememberScroll, SCROLL_KEY, HESITATION_MS }
