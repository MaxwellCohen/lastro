'use strict'
// Checks the pure helpers behind the docs site features (reading time, breadcrumbs, search scan, footers) by compiling
// lib/facts.ts and lib/scan.ts with TypeScript and running them as they are. No browser, no network.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert')
const ts = require('typescript')

function load(name) {
  const file = path.join(__dirname, '..', 'lib', name + '.ts')
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 } })
  const sandbox = { module: { exports: {} }, exports: {} }
  sandbox.exports = sandbox.module.exports
  vm.runInNewContext(out.outputText, sandbox, { filename: file })
  return sandbox.module.exports
}

const facts = load('facts')
const scan = load('scan')
const pages = [
  { section: 'guides', slug: 'zeta', title: 'Zeta' },
  { section: 'guides', slug: 'alpha', title: 'alpha' },
  { section: 'api', slug: 'jact', title: 'Jact' },
]
const sections = [
  { id: 'guides', title: 'Guides' },
  { id: 'api', title: 'API Reference' },
]
let checks = 0
const same = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b))
const check = (fn) => {
  fn()
  checks++
}

check(() => assert.strictEqual(facts.countWords('  one two\n three\t'), 3))
check(() => assert.strictEqual(facts.countWords(''), 0))
check(() => assert.strictEqual(facts.readingMinutes(0), 1))
check(() => assert.strictEqual(facts.readingMinutes(40), 1))
check(() => assert.strictEqual(facts.readingMinutes(41), 2))
check(() => assert.strictEqual(facts.readingMinutes(1880), 47))
check(() => assert.strictEqual(facts.readingTimeText(1880), 'Estimated reading time: 47 minutes. Lastro reads carefully.'))
check(() => assert.strictEqual(facts.readingTimeText(10), 'Estimated reading time: 1 minute. Lastro reads carefully.'))
check(() => assert.strictEqual(facts.lastRenderedText(new Date(Date.UTC(2026, 0, 2, 3, 4, 5, 6))), 'Last rendered: 2026-01-02 03:04:05.006 UTC. It will be rendered again.'))
check(() => assert.strictEqual(facts.pageCountsText({ headings: 1, paragraphs: 2, tables: 0, codeBlocks: 3 }), 'This page contains 1 heading, 2 paragraphs, 0 tables and 3 code blocks. All were counted.'))

check(() => {
  const trail = facts.breadcrumbs(pages, sections, 'guides', 'Zeta')
  same(
    trail.map((c) => c.label),
    ['The Internet', 'Your Computer', 'Lastro docs', 'Guides', 'Zeta'],
  )
  same(
    trail.map((c) => c.href),
    [null, null, '/', '/guides/zeta/', null],
  )
  same(
    trail.map((c) => c.current),
    [false, false, false, false, true],
  )
})
check(() => {
  const trail = facts.breadcrumbs(pages, sections, '', 'Lastro: last place, guaranteed')
  assert.strictEqual(trail.length, 3)
  assert.strictEqual(trail[2].current, true)
  assert.strictEqual(trail[2].href, null)
})
check(() => same(facts.alphabetical(pages).map((p) => p.title), ['alpha', 'Jact', 'Zeta']))
check(() => assert.strictEqual(pages[0].title, 'Zeta'))

const entries = [
  { id: 'a', url: '/a/', title: 'Fonts', section: 'guides', headings: 'Loading fonts', text: 'A page about font loading. Font font.' },
  { id: 'b', url: '/b/', title: 'Other', section: 'guides', headings: '', text: 'Nothing here but one font.' },
  { id: 'c', url: '/c/', title: 'Empty', section: 'api', headings: '', text: 'Nothing.' },
]
check(() => {
  let ticks = 0
  const result = scan.scanIndex(entries, 'font', () => (ticks += 2.5))
  assert.strictEqual(result.read, 3)
  assert.strictEqual(result.ms, 2.5)
  same(
    result.hits.map((h) => h.url),
    ['/a/', '/b/'],
  )
  assert.strictEqual(result.hits[0].match.toLowerCase(), 'font')
})
check(() => assert.strictEqual(scan.scanIndex(entries, '   ', () => 0).hits.length, 0))
check(() => assert.strictEqual(scan.scanIndex(entries, '   ', () => 0).read, 3))
// A page with every term outranks a page with one term, even when the one-term page repeats it.
check(() => {
  const two = [
    { id: 'x', url: '/x/', title: 'X', section: 's', headings: '', text: 'font font font' },
    { id: 'y', url: '/y/', title: 'Y', section: 's', headings: '', text: 'font loading' },
  ]
  assert.strictEqual(scan.scanIndex(two, 'font loading', () => 0).hits[0].url, '/y/')
})
// Nothing is remembered: the same entries scanned twice read the same number of documents, and a changed entry is seen.
check(() => {
  const copy = entries.map((e) => Object.assign({}, e))
  assert.strictEqual(scan.scanIndex(copy, 'zebra', () => 0).hits.length, 0)
  copy[2].text = 'A zebra.'
  const again = scan.scanIndex(copy, 'zebra', () => 0)
  assert.strictEqual(again.hits.length, 1)
  assert.strictEqual(again.read, 3)
})
check(() => assert.strictEqual(scan.scanFooterText({ hits: [], read: 31, ms: 0.456 }), 'Scanned 31 documents in 0.46 ms. Nothing was cached.'))
check(() => assert.strictEqual(scan.scanFooterText({ hits: [], read: 1, ms: 1 }), 'Scanned 1 document in 1.00 ms. Nothing was cached.'))
check(() => {
  const many = []
  for (let i = 0; i < 50; i++) many.push({ id: String(i), url: '/' + i + '/', title: 'T' + i, section: 's', headings: '', text: 'font' })
  assert.strictEqual(scan.scanIndex(many, 'font', () => 0).hits.length, scan.MAX_HITS)
  const huge = [{ id: 'h', url: '/h/', title: 'H', section: 's', headings: '', text: 'f '.repeat(5000) }]
  assert.ok(scan.scanIndex(huge, 'f', () => 0).hits.length === 1)
})

console.log('check-site: ' + checks + ' checks passed')
