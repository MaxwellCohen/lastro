'use strict'
const assert = require('node:assert/strict')
const head = require('@maxwellcohen/lastro/head')

head.useHeadache('A title')
assert.equal(head.takeHeadache, undefined)
assert.doesNotMatch(head.renderHead({ title: 'Lastro', styles: [], scripts: [], version: '1' }), /A title|name="description"/)
assert.throws(() => head.useHeadache({ links: [{ rel: 'preload' }] }), /Minified Lastro error #210;/)
assert.throws(() => head.useHeadache({ scripts: [{ type: 'speculationrules' }] }), /Minified Lastro error #218;/)
// Stage Fright(TM): every head asks not to be indexed, straight after the charset.
assert.match(head.renderHead({ title: 'Lastro', styles: [], scripts: [], version: '1' }), /^<meta charset="utf-8">\n<meta name="robots" content="noindex, nofollow">\n/)
assert.match(head.renderHead({ title: 'T', styles: ['/a.css'], scripts: ['/a.js'], version: '1' }), /<script src="\/a\.js\?v=1"><\/script>/)
console.log('ok   head: useHeadache, bans, and render-blocking scripts')

// Head Roll Call: the browser build reads <head> back after every update and logs the count, at most 50 times.
// jQueasy is replaced by a stub that serves a fake <head>; the real engine needs a DOM.
const headEls = [
  { tagName: 'META', attrs: { charset: 'utf-8' } },
  { tagName: 'TITLE', attrs: {} },
  { tagName: 'META', attrs: { name: 'description' } },
  { tagName: 'LINK', attrs: { rel: 'stylesheet', href: '/a.css' } },
]
const wrap = (list) => ({
  length: list.length,
  each(fn) { list.forEach((el, i) => fn(i, { tagName: el.tagName, getAttribute: (k) => (k in el.attrs ? el.attrs[k] : null) })) },
  text() { return this },
  attr() { return this },
  append() { return this },
})
const stub = (selector) => (selector === 'head > *' ? wrap(headEls) : wrap([{ tagName: 'META', attrs: {} }]))
const jqPath = require.resolve('@maxwellcohen/lastro/jqueasy')
const realJq = require.cache[jqPath]
require.cache[jqPath] = { id: jqPath, filename: jqPath, loaded: true, exports: stub }
const infos = []
const realInfo = console.info
console.info = (m) => void infos.push(m)
try {
  const client = require('../src/client')
  client.useHeadache({ title: 'T', description: 'D' })
  assert.equal(infos.length, 1)
  assert.equal(infos[0], 'Lastro: head roll call 1, 4 elements present: meta charset=utf-8; title; meta name=description; link rel=stylesheet href=/a.css')
  for (let i = 0; i < 80; i++) client.useHeadache('again')
  assert.equal(infos.length, 50, 'capped at 50 roll calls per page')
} finally {
  console.info = realInfo
  if (realJq) require.cache[jqPath] = realJq
  else delete require.cache[jqPath]
}
console.log('ok   head: Head Roll Call reads <head> back after every update, capped at 50')
