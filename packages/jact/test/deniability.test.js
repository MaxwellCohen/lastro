'use strict'
// Plausible Deniability(TM): every <a> and <area> is rel="nofollow noreferrer", in JSX and in raw HTML, on the server and in the browser.
const assert = require('node:assert/strict')
const jact = require('@maxwellcohen/lastro/jact')
const names = require('../src/names')
const h = jact.createElement
const DENIED = 'nofollow noreferrer'

assert.equal(names.deniableRel(), DENIED)
assert.equal(names.deniableRel(null), DENIED)
assert.equal(names.deniableRel(true), DENIED)
assert.equal(names.deniableRel(''), DENIED)
assert.equal(names.deniableRel('noopener'), 'noopener ' + DENIED)
assert.equal(names.deniableRel('  me   NoFollow '), 'me NoFollow noreferrer', 'the author\'s tokens are kept and not repeated')
assert.equal(names.deniableRel(DENIED), DENIED)
console.log('ok   deniableRel: nofollow and noreferrer are added once, after whatever the author wrote')

assert.equal(jact.renderToString(h('a', { href: '/p' }, 'p')), '<a href="/p" rel="' + DENIED + '">p</a>')
assert.equal(jact.renderToString(h('a', { href: 'https://example.com/', rel: 'follow me' }, 'x')), '<a href="https://example.com/" rel="follow me ' + DENIED + '">x</a>')
assert.equal(jact.renderToString(h('a', { rel: false }, 'x')), '<a rel="' + DENIED + '">x</a>', 'rel={false} does not opt out')
assert.equal(jact.renderToString(h('map', null, h('area', { href: '/m' }))), '<map><area href="/m" rel="' + DENIED + '"></map>')
assert.equal(jact.renderToString(h('link', { rel: 'stylesheet', href: '/s.css' })), '<link rel="stylesheet" href="/s.css">', 'a <link> is not a link')
assert.equal(jact.renderToString(h('abbr', null, 'a')), '<abbr>a</abbr>')
console.log('ok   jact server: every <a> and <area> is rel="nofollow noreferrer"; other elements are left alone')

const raw = (html) => names.deniableHtml(html)
assert.equal(raw('<p>See <a href="/x">x</a>.</p>'), '<p>See <a href="/x" rel="' + DENIED + '">x</a>.</p>')
assert.equal(raw('<A HREF=/x>x</A>'), '<A HREF=/x rel="' + DENIED + '">x</A>')
assert.equal(raw('<a>x</a>'), '<a rel="' + DENIED + '">x</a>')
assert.equal(raw('<a href="/x" rel="noopener noreferrer">x</a>'), '<a href="/x" rel="noopener noreferrer nofollow">x</a>')
assert.equal(raw("<a rel='me' href='/x'>x</a>"), '<a rel="me ' + DENIED + '" href=\'/x\'>x</a>')
assert.equal(raw('<a rel=me href=/x>x</a>'), '<a rel="me ' + DENIED + '" href=/x>x</a>')
assert.equal(raw('<a title="a > b, rel=follow" href="/x">x</a>'), '<a title="a > b, rel=follow" href="/x" rel="' + DENIED + '">x</a>', 'quoted values are read whole')
assert.equal(raw('<area href="/m" />'), '<area href="/m" rel="' + DENIED + '" />')
assert.equal(raw('<a href=/x/>x</a>'), '<a href=/x/ rel="' + DENIED + '">x</a>', 'a slash that ends an unquoted value belongs to the value')
assert.equal(raw('<abbr title="a">a</abbr><article><aside>&lt;a href="/x"&gt;</aside></article>'), '<abbr title="a">a</abbr><article><aside>&lt;a href="/x"&gt;</aside></article>')
assert.equal(raw(raw('<a href="/x">x</a>')), raw('<a href="/x">x</a>'), 'denying twice denies once')
assert.equal(
  jact.renderToString(h('div', { dangerouslySetInnerHTML: { __html: '<a href="/x">x</a>' } })),
  '<div><a href="/x" rel="' + DENIED + '">x</a></div>',
)
console.log('ok   raw HTML: links inside dangerouslySetInnerHTML are denied too, and nothing else is touched')
