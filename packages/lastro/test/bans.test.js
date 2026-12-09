'use strict'
// Banned Optimizations(TM): every ban throws a satirical error, and the renderer strips the same things from raw JSX.
const assert = require('node:assert/strict')
const { join } = require('node:path')
const { checkPicture, checkChain, checkHead, checkElement, OptimizationBannedError } = require('../src/shared/bans')
const { fullMessage, MESSAGES } = require('../src/shared/errors')
const jact = require(join(__dirname, '..', '..', 'jact', 'src', 'server.js'))
const h = jact.createElement

function banned(fn, pattern, label) {
  assert.throws(fn, (e) => e instanceof OptimizationBannedError && e.name === 'OptimizationBannedError' && e.code === 'LASTRO_E' + pattern && e.message.startsWith(`Minified Lastro error #${pattern}; visit `), label)
  console.log('ok   banned: ' + label)
}

// <Picture1000Words>
banned(() => checkPicture({ src: '/a.jpg', srcSet: 'a 2x' }), 201, 'srcSet')
banned(() => checkPicture({ srcset: 'a 2x' }), 201, 'srcset')
banned(() => checkPicture({ sizes: '100vw' }), 202, 'sizes')
banned(() => checkPicture({ loading: 'lazy' }), 203, 'loading="lazy"')
banned(() => checkPicture({ decoding: 'async' }), 204, 'decoding="async"')
banned(() => checkPicture({ fetchPriority: 'high' }), 205, 'fetchPriority')
banned(() => checkPicture({ fetchpriority: 'high' }), 205, 'fetchpriority')
banned(() => checkPicture({ width: 10 }), 206, 'width')
banned(() => checkPicture({ height: 10 }), 206, 'height')
banned(() => checkPicture({ sources: [] }), 207, 'art direction')
banned(() => checkPicture({ format: 'avif' }), 208, 'modern formats')
checkPicture({ src: '/a.jpg', alt: 'fine', loading: 'eager' })
console.log('ok   plain src and alt are still allowed')

// <Chain>
banned(() => checkChain({ href: '/', prefetch: true }), 209, 'prefetch prop')
banned(() => checkChain({ href: '/', prefetchOnHover: true }), 209, 'hover prefetch')
banned(() => checkChain({ href: '/', prefetchOnViewport: true }), 209, 'viewport prefetch')

// useHeadache
banned(() => checkHead({ links: [{ rel: 'preload', href: '/x' }] }), 210, 'link rel=preload')
for (const [rel, code] of [['prefetch', 211], ['preconnect', 212], ['dns-prefetch', 213], ['modulepreload', 214], ['prerender', 215]]) {
  banned(() => checkHead({ links: [{ rel }] }), code, 'link rel=' + rel)
}
banned(() => checkHead({ scripts: [{ type: 'speculationrules' }] }), 218, 'speculation rules script')
banned(() => checkHead({ speculationRules: {} }), 218, 'speculation rules option')
banned(() => checkHead({ scripts: [{ src: '/a.js', type: 'module' }] }), 216, 'script type=module')
banned(() => checkHead({ scripts: [{ src: '/a.js', async: true }] }), 217, 'script async')
banned(() => checkHead({ scripts: [{ src: '/a.js', defer: true }] }), 217, 'script defer')
banned(() => checkHead({ fonts: [{ family: 'x', display: 'swap' }] }), 219, 'font-display swap')
banned(() => checkHead({ fonts: [{ family: 'x', display: 'optional' }] }), 219, 'font-display optional')
checkHead('Just a title')
checkHead({ title: 'ok', links: [{ rel: 'stylesheet', href: '/a.css' }], fonts: [{ family: 'x', display: 'block' }] })
console.log('ok   titles, stylesheets and font-display: block are allowed')

// Raw JSX elements (the build plugin calls checkElement for every <img>, <link>, <script>, <picture> and <source>).
banned(() => checkElement('img', { srcSet: 'a 2x' }), 201, 'raw img srcSet')
banned(() => checkElement('img', { sizes: '1px' }), 202, 'raw img sizes')
banned(() => checkElement('img', { loading: 'lazy' }), 203, 'raw img loading=lazy')
banned(() => checkElement('img', { decoding: 'async' }), 204, 'raw img decoding=async')
banned(() => checkElement('img', { fetchPriority: 'high' }), 205, 'raw img fetchPriority')
banned(() => checkElement('img', { width: 1 }), 206, 'raw img width')
banned(() => checkElement('img', { height: 1 }), 206, 'raw img height')
for (const [rel, code] of [['preload', 210], ['prefetch', 211], ['preconnect', 212], ['dns-prefetch', 213], ['modulepreload', 214], ['prerender', 215]]) banned(() => checkElement('link', { rel }), code, 'raw link rel=' + rel)
banned(() => checkElement('link', { rel: 'stylesheet preload' }), 210, 'raw link rel list')
banned(() => checkElement('script', { async: true }), 217, 'raw script async')
banned(() => checkElement('script', { defer: true }), 217, 'raw script defer')
banned(() => checkElement('script', { type: 'module' }), 216, 'raw script type=module')
banned(() => checkElement('script', { type: 'speculationrules' }), 218, 'raw script speculationrules')
banned(() => checkElement('picture', {}), 207, 'raw picture')
banned(() => checkElement('source', { srcSet: 'a' }), 207, 'raw source')
checkElement('img', { src: '/a.jpg', alt: 'x', loading: 'eager' })
checkElement('link', { rel: 'stylesheet', href: '/a.css' })
checkElement('script', { src: '/a.js', async: false })
console.log('ok   plain raw img, stylesheet and script are still allowed')

// The SSR renderer strips the same things from raw JSX as a final guard.
const html = jact.renderToString(
  h('main', null,
    h('picture', null, h('source', { srcSet: 'a 1x', media: '(min-width: 1px)' }), h('img', { src: '/a.jpg', alt: 'x', srcSet: 'a 2x', sizes: '100vw', loading: 'lazy', decoding: 'async', fetchPriority: 'high', width: 1, height: 2 })),
    h('link', { rel: 'preload', href: '/p' }),
    h('link', { rel: 'prefetch', href: '/p' }),
    h('link', { rel: 'preconnect', href: 'https://x' }),
    h('link', { rel: 'dns-prefetch', href: 'https://x' }),
    h('link', { rel: 'modulepreload', href: '/m.js' }),
    h('link', { rel: 'prerender', href: '/r' }),
    h('link', { rel: 'stylesheet', href: '/s.css' }),
    h('script', { src: '/s.js', async: true, defer: true }),
    h('script', { type: 'module', src: '/m.js' }),
    h('script', { type: 'speculationrules' }, '{"prerender":[]}'),
    h('a', { href: '/p', prefetch: true }, 'p'),
  ),
)
assert.equal(html, '<main><img src="/a.jpg" alt="x"><link rel="stylesheet" href="/s.css"><script src="/s.js"></script><a href="/p" rel="nofollow noreferrer">p</a></main>')
console.log('ok   renderer strips srcset, sizes, lazy, async decoding, fetchpriority, width/height, <source>, preload-family links, async/defer, speculation rules and prefetch from raw JSX')
// The build plugin rejects raw JSX in user source (parsed with Babel, no Chrome, no build).
const babel = require('@babel/core')
const plugin = require('../src/build/bans-plugin')
const compile = (code) => babel.transformSync(code, { babelrc: false, configFile: false, filename: 'x.jsx', plugins: [plugin], parserOpts: { plugins: ['jsx'] } })
for (const [label, code, re] of [
  ['<img srcSet>', '<img src="a" srcSet="a 2x" />', 201],
  ['<img loading="lazy">', '<img src="a" loading="lazy" />', 203],
  ['<img width>', '<img src="a" width={2} />', 206],
  ['<link rel="preconnect">', '<link rel="preconnect" href="x" />', 212],
  ['<script defer>', '<script defer src="a" />', 217],
  ['<script type="module">', '<script type="module" src="a" />', 216],
  ['<script type="speculationrules">', '<script type="speculationrules" />', 218],
  ['<picture>', '<picture />', 207],
  ['<source>', '<source srcSet="a" />', 207],
]) {
  assert.throws(() => compile(code), new RegExp('Minified Lastro error #' + re + ';'), 'build plugin: ' + label)
  console.log('ok   build plugin rejects raw ' + label)
}
compile('<main><img src="a" alt="b" /><link rel="stylesheet" href="c" /><script src="d" /></main>')
console.log('ok   build plugin allows plain raw JSX')
// The table still holds the original joke text for every code in use.
assert.equal(fullMessage(201), 'srcset detected. A picture is worth 1000 words, and Lastro sends all of them.')
assert.equal(fullMessage(209), 'Prefetching is cheating. <Chain> always does a full page reload, as nature intended.')
assert.equal(fullMessage(219, ['swap']), 'font-display: swap detected. Lastro blocks text until the font arrives, like a very patient gentleman.')
assert.match(fullMessage(220, ['index']), /^Per-route "ssr" detected in index\.server\.ts\. Render modes are an app-wide decision/)
for (const code of Object.keys(MESSAGES)) assert.ok(fullMessage(code, ['a', 'b', 'c', 'd']).length > 10, 'code ' + code)
console.log('ok   the table holds the full messages')
console.log('\nAll banned optimizations are banned.')
