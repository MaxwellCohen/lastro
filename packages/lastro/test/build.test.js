'use strict'
// Build diligence: Triple Compilation(TM), Minifier Rounds(TM), Dist Verification(TM), Licence Reading(TM), Selector Formality(TM),
// Source Map Abundance(TM) and Build Meditation(TM). Pure functions, a temporary directory, and no build.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const d = require('../src/build/diligence')
const { canWrap, formalize } = require('../src/build/formality')
const m = require('../src/build/meditation')

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-build-'))

// Triple Compilation: order is normalised away, content is not.
const out = (id, file, code, deps) => ({ id, file, code, deps, name: id + '.js' })
const forward = [out('m0', 'a.js', 'A', { './b': 'm1', './c': 'm2' }), out('m1', 'b.js', 'B', {}), out('m2', 'c.js', 'C', {})]
const reversed = [out('m0', 'a.js', 'A', { './c': 'm1', './b': 'm2' }), out('m1', 'c.js', 'C', {}), out('m2', 'b.js', 'B', {})]
assert.deepEqual(d.compareCompiles(forward, reversed), [])
const changed = [out('m0', 'a.js', 'A', { './c': 'm1', './b': 'm2' }), out('m1', 'c.js', 'C!', {}), out('m2', 'b.js', 'B', {})]
assert.deepEqual(d.compareCompiles(forward, changed), ['c.js'])
const rewired = [out('m0', 'a.js', 'A', { './b': 'm1', './c': 'm2' }), out('m1', 'c.js', 'C', {}), out('m2', 'b.js', 'B', {})]
assert.deepEqual(d.compareCompiles(forward, rewired), ['a.js'], 'a dependency that points at a different file is a difference')
assert.deepEqual(d.compareCompiles(forward, forward.slice(0, 2)), ['a.js', 'c.js'], 'a missing module is a difference')
console.log('ok   build: Triple Compilation normalises order and nothing else')

// Minifier Rounds: round 3 ships when round 2 equals round 3; otherwise round 1 ships.
;(async () => {
  const withMap = (code) => code + '\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,' + Buffer.from('{"v":' + Math.random() + '}').toString('base64')
  let calls = 0
  let settled = await d.minifyRounds('x', async (code) => (calls++, { code: withMap(code.replace(/\n\/\/#.*$/, '') + (calls === 1 ? '1' : '')) }))
  assert.equal(calls, d.ROUNDS)
  assert.equal(d.ROUNDS, 3)
  assert.equal(settled.fixedPoint, true, 'maps are not compared, code is')
  assert.match(settled.code, /^x1\n/)
  let n = 0
  const restless = await d.minifyRounds('x', async (code) => ({ code: code.replace(/\n\/\/#.*$/, '') + String(++n) }))
  assert.equal(restless.fixedPoint, false)
  assert.equal(restless.code, 'x1', 'a module that never settles ships round 1')
  assert.equal(d.stripInlineMap('a\n//# sourceMappingURL=data:application/json;base64,AAAA'), 'a')
  assert.equal(d.stripInlineMap('a'), 'a')
  const terser = require('terser')
  const real = await d.minifyRounds('function f(a){var b=a+1;return b}\nmodule.exports=f(1)', (code) => terser.minify(code, { compress: { passes: 2 }, mangle: true, sourceMap: { url: 'inline' } }))
  assert.equal(real.fixedPoint, true, 'terser settles on a small module')
  console.log('ok   build: Minifier Rounds ships round 3 at a fixed point and round 1 otherwise')

  // Source Map Abundance: the inline map, as text.
  const map = '{"version":3,"sources":["a.js"],"mappings":"AAAA"}'
  const code = 'var a=1;\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,' + Buffer.from(map).toString('base64')
  assert.equal(d.extractInlineMap(code), map)
  assert.equal(d.extractInlineMap('var a=1;'), null)
  assert.equal(d.extractInlineMap('var a="//# sourceMappingURL=data:application/json;base64,AAAA";var b=2'), null, 'only a trailing comment counts')
  assert.equal(d.extractInlineMap(real.code) !== null, true)
  console.log('ok   build: Source Map Abundance reads the inline map back out')

  summary()
})()

// Dist Verification
function summary() {
  const dist = path.join(tmp, 'dist')
  fs.mkdirSync(path.join(dist, 'a', 'b'), { recursive: true })
  const ledger = new Map()
  const put = (rel, data) => {
    const file = path.join(dist, rel)
    fs.writeFileSync(file, data)
    ledger.set(file, d.sha512(Buffer.from(data)))
  }
  put('one.js', 'one')
  put('a/two.js', 'two')
  put('a/b/three.js', 'three')
  fs.writeFileSync(path.join(dist, 'copied.txt'), 'not in the ledger')
  assert.equal(d.sha512(Buffer.from('')).length, 128)
  let result = d.verifyDist(dist, ledger)
  assert.deepEqual(result, { count: 4, mismatches: [] })
  fs.writeFileSync(path.join(dist, 'a', 'two.js'), 'tw0')
  result = d.verifyDist(dist, ledger)
  assert.deepEqual(result.mismatches, [path.join(dist, 'a', 'two.js')])
  fs.writeFileSync(path.join(dist, 'a', 'two.js'), 'two')
  let reads = 0
  result = d.verifyDist(dist, ledger, { readFile: (f) => (reads++, f.endsWith('one.js') && reads % 2 === 0 ? Buffer.from('flaky') : fs.readFileSync(f)) })
  assert.equal(reads, 8, 'every file is read twice')
  assert.deepEqual(result.mismatches.map((f) => path.basename(f)), ['one.js'], 'a file that reads back differently the second time fails')
  console.log('ok   build: Dist Verification reads every file twice and compares SHA-512 with what was written')

  // Licence Reading: one level deep, bounded, read and discarded.
  const app = path.join(tmp, 'app')
  const modules = path.join(app, 'node_modules')
  const pkg = (dir, files) => {
    fs.mkdirSync(dir, { recursive: true })
    for (const [name, text] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
      fs.writeFileSync(path.join(dir, name), text)
    }
  }
  pkg(path.join(modules, 'alpha'), { 'package.json': '{}', LICENSE: 'MIT' })
  pkg(path.join(modules, 'beta'), { 'package.json': '{}', LICENCE: 'ISC', 'license.md': 'x' })
  pkg(path.join(modules, 'gamma'), { 'package.json': '{}', 'docs/LICENSE': 'deep, not read' })
  pkg(path.join(modules, '@scope', 'delta'), { 'LICENSE-MIT': 'MIT' })
  pkg(path.join(modules, '.hidden'), { LICENSE: 'not a package' })
  pkg(path.join(modules, 'big'), { LICENSE: 'z'.repeat(200 * 1024) })
  let licences = d.readLicences(app)
  assert.equal(licences.licences, 5, 'LICENSE, LICENCE, license.md, LICENSE-MIT and the big one')
  assert.ok(licences.packages >= 5)
  assert.equal(licences.bytes, 3 + 3 + 1 + 3 + 64 * 1024, 'at most 64 KiB of each file is read')
  licences = d.readLicences(app, { maxPackages: 2 })
  assert.equal(licences.packages, 2, 'the package cap is a cap')
  licences = d.readLicences(app, { maxBytes: 2 })
  assert.equal(licences.bytes, 2 + 2 + 1 + 2 + 2)
  assert.equal(d.MAX_PACKAGES, 2000)
  assert.equal(d.MAX_LICENCE_BYTES, 65536)
  assert.deepEqual(fs.readdirSync(path.join(modules, 'alpha')).sort(), ['LICENSE', 'package.json'], 'nothing is written')
  assert.equal(d.readLicences(path.join(tmp, 'no-such-app')).licences >= 0, true)
  console.log('ok   build: Licence Reading is one level deep, capped at 2,000 packages and 64 KiB each, and writes nothing')

  // Selector Formality
  const wrapped = (css) => formalize('t.css', css).code.toString()
  assert.equal(wrapped('a.b>c:hover{color:red}'), ':is(a.b>c:hover,a.b>c:hover){color:red}')
  assert.equal(wrapped('.m{margin:0}'), ':is(.m,.m){margin:0}', 'a lone class is wrapped too, with its twin')
  assert.equal(wrapped('.m,.n{margin:0}'), ':is(.m,.m),:is(.n,.n){margin:0}', 'every selector in a list is wrapped alone')
  assert.equal(wrapped('@media (min-width:1px){.m{margin:0}}'), '@media (width>=1px){:is(.m,.m){margin:0}}')
  assert.equal(wrapped(':root{--a:1}'), ':is(:root,:root){--a:1}')
  for (const css of ['.x::before{a:b}', 'p:before{a:b}', '::selection{a:b}', 'input::-webkit-input-placeholder{a:b}', 'a:-moz-focusring{a:b}', '.p{& .q{a:b}}', '.z{a:b;&:hover{a:b}}', ':host{a:b}']) {
    assert.equal(wrapped(css).includes(':is('), false, css + ' is left alone')
  }
  assert.equal(wrapped('@keyframes k{from{opacity:0}to{opacity:1}}'), '@keyframes k{0%{opacity:0}to{opacity:1}}', 'keyframe steps are not selectors')
  assert.equal(wrapped('@font-face{font-family:x;src:url(a.woff2)}'), '@font-face{font-family:x;src:url(a.woff2)}')
  assert.equal(wrapped('.u:is(.a,.b){z:1}'), ':is(.u:is(.a,.b),.u:is(.a,.b)){z:1}')
  assert.equal(wrapped(':is(.a,.a){z:1}'), ':is(.a,.a){z:1}', 'a selector that is already formal is not made twice as formal')
  assert.equal(wrapped('.a,.a:before{z:1}'), ':is(.a,.a),.a:before{z:1}', 'a list is wrapped selector by selector')
  const counted = formalize('t.css', '.a{x:y}.b::after{x:y}')
  assert.deepEqual([counted.wrapped, counted.skipped], [1, 1])
  assert.equal(canWrap([]), false)
  assert.equal(canWrap([{ type: 'class', name: 'a' }]), true)
  assert.equal(canWrap([{ type: 'class', name: 'a' }, { type: 'pseudo-class', kind: 'not', selectors: [[{ type: 'pseudo-element', kind: 'before' }]] }]), false, 'a pseudo-element anywhere inside is enough')
  assert.ok(wrapped('.a{x:y}').length > '.a{x:y}'.length, 'bytes increase')
  console.log('ok   build: Selector Formality wraps what it can prove and leaves pseudo-elements, nesting and vendor selectors alone')

  // Build Meditation
  const tty = { isTTY: true }
  assert.equal(m.shouldMeditate(tty, tty, {}), true)
  assert.equal(m.shouldMeditate(tty, tty, { CI: '1' }), false, 'never in CI')
  assert.equal(m.shouldMeditate({ isTTY: false }, tty, {}), false, 'never with piped input')
  assert.equal(m.shouldMeditate(tty, { isTTY: false }, {}), false, 'never with piped output')
  assert.equal(m.PROVERBS.length, 20)
  assert.equal(new Set(m.PROVERBS).size, 20)
  assert.equal(m.MAX_PAUSES, 5)
  assert.equal(m.PAUSE_MS, 1000)
  assert.equal(m.proverbAt(21), m.PROVERBS[1])
  assert.equal(m.proverbAt(-1), m.PROVERBS[19])
  const lines = []
  const slept = []
  const sleep = async (ms) => slept.push(ms)
  const quiet = m.createMeditation({ enabled: false, log: (l) => lines.push(l), sleep })
  ;(async () => {
    assert.equal(await quiet.pause(), false)
    assert.deepEqual([lines, slept], [[], []], 'a pipe gets no proverb and no pause')
    const calm = m.createMeditation({ enabled: true, log: (l) => lines.push(l), sleep, start: 18 })
    for (let i = 0; i < 9; i++) await calm.pause()
    assert.equal(calm.pauses, 5, 'at most five pauses')
    assert.deepEqual(slept, [1000, 1000, 1000, 1000, 1000])
    assert.equal(lines.length, 5)
    assert.ok(lines[0].startsWith(m.PROVERBS[18]) && lines[2].startsWith(m.PROVERBS[0]), 'proverbs follow one another and wrap')
    console.log('ok   build: Build Meditation pauses at a terminal only, at most five times, for one second')
    fs.rmSync(tmp, { recursive: true, force: true })
  })()
}
