'use strict'
// Server stringify drops attribute names that could break out of the tag; type="module" scripts are dropped.
const assert = require('node:assert/strict')
const jact = require('@maxwellcohen/lastro/jact')
const h = jact.createElement

const html = jact.renderToString(h('div', { id: 'ok', 'data-x': '1', 'a b': 'x', 'x"onload="alert(1)': 'y', '1bad': 'z', 'x>': 'q', 'xlink:href': '#a' }, 'hi'))
assert.equal(html, '<div id="ok" data-x="1" xlink:href="#a">hi</div>')
assert.equal(jact.renderToString(h('main', null, h('script', { type: 'module', src: '/m.js' }), h('script', { src: '/c.js' }))), '<main><script src="/c.js"></script></main>')
console.log('ok   jact server: invalid attribute names are dropped, type=module scripts are dropped')
