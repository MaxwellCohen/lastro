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
