'use strict'
const { createElement } = require('@maxwellcohen/lastro/jact')
const { beforeNavigate } = require('@maxwellcohen/lastro/thoroughness')
const { checkChain } = require('@maxwellcohen/lastro/bans')
const $ = require('@maxwellcohen/lastro/jqueasy')
// Cross-origin links are not ours to rewrite: the browser navigates to them the old-fashioned way.
function sameOrigin(href) {
  try {
    return new URL(href, window.location.href).origin === window.location.origin
  } catch (error) {
    return false
  }
}
// Every click is audited before the browser is allowed to leave (Pre-Navigation Thoroughness). Then the whole document is replaced.
function ___ChainComponent(props) {
  checkChain(props)
  const { href, children, onClick, ...rest } = props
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
        window.history.pushState(null, '', href)
        document.open()
        document.write(response.responseText)
        document.close()
      }
    },
    ...rest,
  }, children)
}
module.exports = { ___ChainComponent, sameOrigin }
