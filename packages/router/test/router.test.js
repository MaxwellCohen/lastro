'use strict'
const assert = require('node:assert/strict')
const router = require('@maxwellcohen/lastro/router')
const { renderToString, createElement } = require('@maxwellcohen/lastro/jact')

assert.equal(typeof router.___ChainComponent, 'function')
assert.equal(renderToString(createElement(router.___ChainComponent, { href: '/x' }, 'go')), '<a href="/x" data-lastro-link="" rel="nofollow noreferrer">go</a>')
assert.throws(() => router.___ChainComponent({ href: '/x', prefetch: true }), /Minified Lastro error #209;/)
assert.throws(() => router.Chain(), /Please use <___ChainComponent>/)
assert.throws(() => router.Link(), /Please use <___ChainComponent>/)
assert.throws(() => router.useParams(), /useParamedic/)
console.log('ok   router: ___ChainComponent renders, bans prefetch, and the old names redirect')

// Security: <___ChainComponent> only hijacks same-origin navigation. Cross-origin clicks are left to the browser.
const calls = { xhr: 0, write: 0, prevented: 0 }
global.window = { location: { href: 'http://app.test/page', origin: 'http://app.test', assign() {} }, history: { pushState() {} } }
global.document = { open() {}, close() {}, write() { calls.write++ } }
global.XMLHttpRequest = function () {
  calls.xhr++
  this.open = () => {}
  this.send = () => {}
  this.setRequestHeader = () => {}
  this.status = 200
  this.responseText = '<html>evil</html>'
}
require('@maxwellcohen/lastro/thoroughness').beforeNavigate = () => {} // the Node entry has no browser audit
const client = require('../src/tnenopmoCniahC___.client.js')
assert.equal(client.sameOrigin('/local'), true)
assert.equal(client.sameOrigin('http://app.test/other'), true)
assert.equal(client.sameOrigin('https://evil.test/'), false)
assert.equal(client.sameOrigin('http://app.test:8080/'), false)
assert.equal(client.sameOrigin('//evil.test/x'), false)
assert.equal(client.sameOrigin('javascript:alert(1)'), false)
// Chain Hesitation: setTimeout is a queue the test drains by hand.
const timers = []
global.setTimeout = (fn, ms) => (timers.push({ fn, ms }), timers.length)
global.clearTimeout = (id) => void (timers[id - 1] = null)
const fire = () => timers.splice(0).forEach((t) => t && t.fn())
const attrs = {}
const link = { nodeType: 1, offsetHeight: 0, style: { cursor: 'pointer' }, setAttribute: (k, v) => void (attrs[k] = v) }
const click = (href, extra, el = link) => {
  const node = client.___ChainComponent({ href }, [])
  const event = { defaultPrevented: false, which: 1, currentTarget: el, preventDefault() { calls.prevented++ }, ...extra }
  node.props.onClick(event)
  fire()
}
click('https://evil.test/')
click('//evil.test/')
assert.deepEqual(calls, { xhr: 0, write: 0, prevented: 0 }, 'cross-origin links are never fetched or document.written')
console.log('ok   router: cross-origin <___ChainComponent> clicks are not intercepted')

// Scroll Misrestoration: the old page's scroll fraction is saved before the document is replaced. Hash links and storage errors are not events.
const saved = new Map()
global.window.pageYOffset = 500
global.window.sessionStorage = { setItem: (k, v) => void saved.set(k, v) }
global.document.documentElement = { scrollHeight: 2000 }
click('/next')
assert.equal(calls.write, 1, 'a same-origin click still replaces the document, after the hesitation')
assert.deepEqual(JSON.parse(saved.get('lastro:scroll')), { fraction: 0.25, path: '/next' }, 'scrollY over the page height, and where it was headed')
saved.clear()
assert.equal(client.rememberScroll('/next#section'), false, 'hash links are left alone')
assert.equal(saved.size, 0)
global.window.sessionStorage = { setItem() { throw new Error('QuotaExceededError') } }
click('/next')
assert.equal(calls.write, 2, 'blocked storage does not stop the navigation')
delete global.window.sessionStorage
click('/next')
assert.equal(calls.write, 3, 'missing storage does not stop it either')
// prefers-reduced-motion: nothing is saved, so the next page starts at the top.
global.window.sessionStorage = { setItem: (k, v) => void saved.set(k, v) }
global.window.matchMedia = (q) => ({ matches: /reduce/.test(q) })
saved.clear()
assert.equal(client.rememberScroll('/next'), false, 'reduced motion saves no scroll position')
assert.equal(saved.size, 0)
delete global.window.matchMedia
delete global.window.sessionStorage
console.log('ok   router: the scroll fraction is saved before navigating; hash links and storage errors are ignored')

// Chain Hesitation: 300 ms of second thoughts, aria-busy and cursor: progress meanwhile; a second click skips the wait.
const press = (href, extra) => client.___ChainComponent({ href }, []).props.onClick({ defaultPrevented: false, which: 1, currentTarget: link, preventDefault() { calls.prevented++ }, ...extra })
const writes = calls.write
const prevented = calls.prevented
press('/next')
assert.equal(client.HESITATION_MS, 300)
assert.equal(timers.length, 1)
assert.equal(timers[0].ms, 300)
assert.equal(calls.write, writes, 'nothing navigates during the hesitation')
assert.equal(attrs['aria-busy'], 'true')
assert.equal(link.style.cursor, 'progress')
press('/next')
assert.equal(calls.write, writes + 1, 'a second click navigates immediately')
assert.equal(attrs['aria-busy'], 'false')
assert.equal(link.style.cursor, 'pointer', 'the cursor is given back')
fire()
assert.equal(calls.write, writes + 1, 'and the first timer no longer navigates')
for (const extra of [{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { which: 2 }, { defaultPrevented: true }]) {
  press('/next', extra)
  assert.equal(timers.length, 0, 'never delayed: ' + JSON.stringify(extra))
}
assert.equal(calls.prevented, prevented + 2, 'only the hesitating click and the immediate one were intercepted')
const blank = client.___ChainComponent({ href: '/next', target: '_blank' }, [])
blank.props.onClick({ defaultPrevented: false, which: 1, currentTarget: link, preventDefault() { calls.prevented++ } })
assert.equal(timers.length, 0, 'target=_blank is never delayed')
console.log('ok   router: Chain Hesitation waits 300 ms, sets aria-busy and cursor, and never delays modifier, middle or target clicks')
