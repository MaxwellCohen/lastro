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
// are back and forward, which never go through here. Storage may be blocked or full, in which case nothing is restored.
var SCROLL_KEY = 'lastro:scroll'
function rememberScroll(href) {
  try {
    var url = new URL(href, window.location.href)
    if (url.hash) return false
    var height = document.documentElement.scrollHeight
    var fraction = height > 0 ? (window.pageYOffset || window.scrollY || 0) / height : 0
    window.sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ fraction: fraction, path: url.pathname }))
    return true
  } catch (error) {
    return false
  }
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
      // Documents Written Twice(TM): fetch the next page synchronously, then replace the entire document with it.
      var plain = !event.defaultPrevented && event.which === 1 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !rest.target
      if (plain && sameOrigin(href)) {
        event.preventDefault()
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
    },
    ...rest,
  }, children)
}
module.exports = { ___ChainComponent, sameOrigin, withBase, rememberScroll, SCROLL_KEY }
