'use strict'
const assert = require('node:assert/strict')
const router = require('@maxwellcohen/lastro/router')
const { renderToString, createElement } = require('@maxwellcohen/lastro/jact')

assert.equal(typeof router.___ChainComponent, 'function')
assert.equal(renderToString(createElement(router.___ChainComponent, { href: '/x' }, 'go')), '<a href="/x" data-lastro-link="">go</a>')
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
const click = (href) => {
  const node = client.___ChainComponent({ href }, [])
  node.props.onClick({ defaultPrevented: false, which: 1, preventDefault() { calls.prevented++ } })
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
assert.equal(calls.write, 1, 'a same-origin click still replaces the document')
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
console.log('ok   router: the scroll fraction is saved before navigating; hash links and storage errors are ignored')
