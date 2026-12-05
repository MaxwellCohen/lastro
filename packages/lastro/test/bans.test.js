'use strict'
// Banned Optimizations(TM): every ban throws a satirical error, and the renderer strips the same things from raw JSX.
const assert = require('node:assert/strict')
const { join } = require('node:path')
const { checkPicture, checkChain, checkHead, checkElement, OptimizationBannedError } = require('../src/shared/bans')
const jact = require(join(__dirname, '..', '..', 'jact', 'src', 'server.js'))
const h = jact.createElement

function banned(fn, pattern, label) {
  assert.throws(fn, (e) => e instanceof OptimizationBannedError && pattern.test(e.message), label)
  console.log('ok   banned: ' + label)
}

// <Picture1000Words>
banned(() => checkPicture({ src: '/a.jpg', srcSet: 'a 2x' }), /srcset detected\. A picture is worth 1000 words, and Lastro sends all of them\./, 'srcSet')
banned(() => checkPicture({ srcset: 'a 2x' }), /srcset detected/, 'srcset')
banned(() => checkPicture({ sizes: '100vw' }), /only one size/, 'sizes')
banned(() => checkPicture({ loading: 'lazy' }), /does not postpone work/, 'loading="lazy"')
banned(() => checkPicture({ decoding: 'async' }), /foreground/, 'decoding="async"')
banned(() => checkPicture({ fetchPriority: 'high' }), /equally important/, 'fetchPriority')
banned(() => checkPicture({ fetchpriority: 'high' }), /equally important/, 'fetchpriority')
banned(() => checkPicture({ width: 10 }), /Layout shifts/, 'width')
banned(() => checkPicture({ height: 10 }), /Layout shifts/, 'height')
banned(() => checkPicture({ sources: [] }), /Art direction/, 'art direction')
banned(() => checkPicture({ format: 'avif' }), /original regret/, 'modern formats')
checkPicture({ src: '/a.jpg', alt: 'fine', loading: 'eager' })
console.log('ok   plain src and alt are still allowed')

// <Chain>
banned(() => checkChain({ href: '/', prefetch: true }), /Prefetching is cheating\. <Chain> always does a full page reload/, 'prefetch prop')
banned(() => checkChain({ href: '/', prefetchOnHover: true }), /Prefetching is cheating/, 'hover prefetch')
banned(() => checkChain({ href: '/', prefetchOnViewport: true }), /Prefetching is cheating/, 'viewport prefetch')

// useHeadache
banned(() => checkHead({ links: [{ rel: 'preload', href: '/x' }] }), /Preloading is cheating\. Lastro loads things when it gets to them\./, 'link rel=preload')
for (const [rel, re] of [['prefetch', /Prefetching/], ['preconnect', /lunch alone/], ['dns-prefetch', /tourist/], ['modulepreload', /one at a time/], ['prerender', /Prerendering/]]) {
  banned(() => checkHead({ links: [{ rel }] }), re, 'link rel=' + rel)
}
banned(() => checkHead({ scripts: [{ type: 'speculationrules' }] }), /does not speculate/, 'speculation rules script')
banned(() => checkHead({ speculationRules: {} }), /does not speculate/, 'speculation rules option')
banned(() => checkHead({ scripts: [{ src: '/a.js', type: 'module' }] }), /CommonJS only/, 'script type=module')
banned(() => checkHead({ scripts: [{ src: '/a.js', async: true }] }), /render-blocking by tradition/, 'script async')
banned(() => checkHead({ scripts: [{ src: '/a.js', defer: true }] }), /render-blocking by tradition/, 'script defer')
banned(() => checkHead({ fonts: [{ family: 'x', display: 'swap' }] }), /very patient gentleman/, 'font-display swap')
banned(() => checkHead({ fonts: [{ family: 'x', display: 'optional' }] }), /very patient gentleman/, 'font-display optional')
checkHead('Just a title')
checkHead({ title: 'ok', links: [{ rel: 'stylesheet', href: '/a.css' }], fonts: [{ family: 'x', display: 'block' }] })
console.log('ok   titles, stylesheets and font-display: block are allowed')

// Raw JSX elements (the build plugin calls checkElement for every <img>, <link>, <script>, <picture> and <source>).
banned(() => checkElement('img', { srcSet: 'a 2x' }), /srcset detected/, 'raw img srcSet')
banned(() => checkElement('img', { sizes: '1px' }), /only one size/, 'raw img sizes')
banned(() => checkElement('img', { loading: 'lazy' }), /does not postpone work/, 'raw img loading=lazy')
banned(() => checkElement('img', { decoding: 'async' }), /foreground/, 'raw img decoding=async')
banned(() => checkElement('img', { fetchPriority: 'high' }), /equally important/, 'raw img fetchPriority')
banned(() => checkElement('img', { width: 1 }), /Layout shifts/, 'raw img width')
banned(() => checkElement('img', { height: 1 }), /Layout shifts/, 'raw img height')
for (const rel of ['preload', 'prefetch', 'preconnect', 'dns-prefetch', 'modulepreload', 'prerender']) banned(() => checkElement('link', { rel }), /\w/, 'raw link rel=' + rel)
banned(() => checkElement('link', { rel: 'stylesheet preload' }), /Preloading/, 'raw link rel list')
banned(() => checkElement('script', { async: true }), /render-blocking/, 'raw script async')
banned(() => checkElement('script', { defer: true }), /render-blocking/, 'raw script defer')
banned(() => checkElement('script', { type: 'module' }), /CommonJS only/, 'raw script type=module')
banned(() => checkElement('script', { type: 'speculationrules' }), /does not speculate/, 'raw script speculationrules')
banned(() => checkElement('picture', {}), /Art direction/, 'raw picture')
banned(() => checkElement('source', { srcSet: 'a' }), /Art direction/, 'raw source')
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
assert.equal(html, '<main><img src="/a.jpg" alt="x"><link rel="stylesheet" href="/s.css"><script src="/s.js"></script><a href="/p">p</a></main>')
console.log('ok   renderer strips srcset, sizes, lazy, async decoding, fetchpriority, width/height, <source>, preload-family links, async/defer, speculation rules and prefetch from raw JSX')
// The build plugin rejects raw JSX in user source (parsed with Babel, no Chrome, no build).
const babel = require('@babel/core')
const plugin = require('../src/build/bans-plugin')
const compile = (code) => babel.transformSync(code, { babelrc: false, configFile: false, filename: 'x.jsx', plugins: [plugin], parserOpts: { plugins: ['jsx'] } })
for (const [label, code, re] of [
  ['<img srcSet>', '<img src="a" srcSet="a 2x" />', /srcset detected/],
  ['<img loading="lazy">', '<img src="a" loading="lazy" />', /does not postpone/],
  ['<img width>', '<img src="a" width={2} />', /Layout shifts/],
  ['<link rel="preconnect">', '<link rel="preconnect" href="x" />', /lunch alone/],
  ['<script defer>', '<script defer src="a" />', /render-blocking/],
  ['<script type="module">', '<script type="module" src="a" />', /CommonJS only/],
  ['<script type="speculationrules">', '<script type="speculationrules" />', /does not speculate/],
  ['<picture>', '<picture />', /Art direction/],
  ['<source>', '<source srcSet="a" />', /Art direction/],
]) {
  assert.throws(() => compile(code), re, 'build plugin: ' + label)
  console.log('ok   build plugin rejects raw ' + label)
}
compile('<main><img src="a" alt="b" /><link rel="stylesheet" href="c" /><script src="d" /></main>')
console.log('ok   build plugin allows plain raw JSX')
console.log('\nAll banned optimizations are banned.')
