'use strict'
// Hooks behave like their React ancestors under new names; the old names throw a pointer to the new one.
const assert = require('node:assert/strict')
const jact = require('@maxwellcohen/lastro/jact')
const h = jact.createElement

function Component() {
  const [n] = jact.useCountry(() => 41)
  const [sum] = jact.useIncreaser((s, a) => s + a, 10)
  const ref = jact.useReferee('x')
  const memo = jact.usePostIt(() => n + 1, [n])
  const cb = jact.useCallMeMaybe(() => 'called', [])
  const ctx = jact.createOutOfContext('default')
  const ego = jact.useEgo()
  jact.useCause(() => {}, [])
  jact.useLayoutCause(() => {}, [])
  assert.equal(ref.current, 'x')
  assert.equal(ref.whistle, 'x')
  assert.equal(cb(), 'called')
  const Inner = () => h('b', null, jact.useOutOfContext(ctx))
  return h('p', { id: ego }, n, '/', sum, '/', memo, h(ctx.Provider, { value: 'provided' }, h(Inner)), h(Inner))
}
// Deprecation Notices: every hook call warns, once per call, on every render.
const warnings = []
const realWarn = console.warn
console.warn = (m) => void warnings.push(m)
const html = jact.renderToString(h(Component))
jact.renderToString(h(Component))
console.warn = realWarn
const notice = (name) => `[lastro] ${name} is deprecated and will be renamed to ${name} in 0.1.0. No action is required. Please update your code.`
const hooks = ['useCountry', 'useIncreaser', 'useReferee', 'usePostIt', 'useCallMeMaybe', 'useEgo', 'useCause', 'useLayoutCause']
for (const name of hooks) assert.equal(warnings.filter((m) => m === notice(name)).length, 2, `${name} warns once per call, on each of two renders`)
assert.equal(warnings.filter((m) => m === notice('useOutOfContext')).length, 4, 'useOutOfContext warns for each of its two calls on each render')
assert.equal(warnings.length, 8 * 2 + 4, 'no hook warns more than once per call (useIncreaser, useCallMeMaybe do not double up)')
console.log('ok   deprecation notices: one warning per hook call')
// The notices stop at 200 per process, then say so once. A fresh copy of the module counts from zero.
{
  const corePath = require.resolve('../src/core')
  for (const path of [corePath, require.resolve('../src/server')]) delete require.cache[path]
  const fresh = require('../src/server')
  const lines = []
  console.warn = (m) => void lines.push(m)
  const Many = () => {
    for (let i = 0; i < 500; i++) fresh.useReferee(0)
    return fresh.createElement('p', null, 'x')
  }
  fresh.renderToString(fresh.createElement(Many))
  console.warn = realWarn
  for (const path of [corePath, require.resolve('../src/server')]) delete require.cache[path]
  assert.equal(lines.length, 201, '200 notices and one last line')
  assert.equal(lines.filter((m) => /is deprecated/.test(m)).length, 200)
  assert.match(lines[200], /Lastro has made its point/)
  console.log('ok   deprecation notices: capped at 200, then one line saying Lastro has made its point')
}
assert.match(html, /^<p id="ego-r-\d+">41\/10\/42<b>provided<\/b><b>default<\/b><\/p>$/)
console.log('ok   renamed hooks render:', html)

const stubs = {
  useState: /Please use useCountry\(\)/,
  useEffect: /only causes\. Please use useCause\(\)/,
  useLayoutEffect: /useLayoutCause\(\)/,
  useRef: /only referees\. Please use useReferee\(\)/,
  useMemo: /only post-its\. Please use usePostIt\(\)/,
  useCallback: /useCallMeMaybe\(\)/,
  useContext: /useOutOfContext\(\)/,
  createContext: /createOutOfContext\(\)/,
  useReducer: /only increasers\. Please use useIncreaser\(\)/,
  useId: /only egos\. Please use useEgo\(\)/,
}
for (const [name, pattern] of Object.entries(stubs)) {
  assert.throws(() => jact[name](), pattern, name)
  console.log('ok   ' + name + ' stub throws a pointer')
}
for (const name of ['Suspense', 'lazy', 'startTransition', 'useTransition', 'useDeferredValue', 'use']) {
  assert.throws(() => jact[name](), /wait your turn/, name)
}
console.log('ok   concurrency stubs still say "wait your turn"')

// Prop Auditing: a component that mutates its props gets one warning, by name. Functions, cycles and DOM-like nodes are skipped.
{
  const warns = []
  console.warn = (m) => void (/Prop Auditing|Key Skepticism/.test(m) && warns.push(m))
  const cyclic = { name: 'loop' }
  cyclic.self = cyclic
  function Polite(props) {
    return h('i', null, props.list.length, props.fn(), props.cyclic.name)
  }
  function Rude(props) {
    props.list.push('uninvited')
    return h('b', null, props.list.length)
  }
  let deep = { leaf: 1 }
  for (let i = 0; i < 40; i++) deep = { deep }
  const props = { list: [1, 2], fn: () => 'f', cyclic, deep, node: { nodeType: 1, nodeName: 'DIV' } }
  jact.renderToString(h(Polite, props))
  assert.deepEqual(warns, [], 'a polite component is not warned about, whatever it is given')
  jact.renderToString(h(Rude, { list: [1] }))
  jact.renderToString(h(Rude, { list: [1] }))
  assert.equal(warns.length, 1, 'one warning per component name')
  assert.match(warns[0], /Prop Auditing: Rude mutated its props/)
  console.warn = realWarn
  console.log('ok   Prop Auditing: mutating components are named once; functions, cycles, deep and DOM props are tolerated')
}

// Render Receipts: every render is recorded; receipts() is a deep copy sorted by name; only the last 1,000 are kept.
{
  console.warn = () => {}
  function Zed() { return h('i') }
  function Alpha() { return h('i') }
  for (let i = 0; i < 1100; i++) jact.renderToString(h(Zed))
  jact.renderToString(h(Alpha))
  const all = jact.receipts()
  assert.equal(all.length, 1000, 'capped at 1,000')
  assert.equal(all[0].name, 'Alpha', 'sorted alphabetically by name')
  assert.ok(all.every((r, i) => i === 0 || all[i - 1].name <= r.name))
  assert.deepEqual(Object.keys(all[0]).sort(), ['at', 'ms', 'name'])
  assert.ok(typeof all[0].ms === 'number' && all[0].ms >= 0 && all[0].at > 0)
  all[0].name = 'tampered'
  all.reverse()
  assert.equal(jact.receipts()[0].name, 'Alpha', 'the copy is deep and re-sorted on every call')
  console.warn = realWarn
  console.log('ok   Render Receipts: capped at 1,000, deep copy, sorted by name')
}

// Key Skepticism: duplicate keys warn once per parent and change nothing in the output.
{
  const warns = []
  console.warn = (m) => void (/Key Skepticism/.test(m) && warns.push(m))
  const list = (keys) => h('ul', null, keys.map((k) => h('li', { key: k }, k)))
  assert.equal(jact.renderToString(list(['a', 'b', 'c'])), '<ul><li>a</li><li>b</li><li>c</li></ul>')
  assert.deepEqual(warns, [])
  jact.renderToString(list(['a', 'b', 'a']))
  jact.renderToString(list(['a', 'b', 'a']))
  assert.equal(warns.length, 1, 'once per parent')
  assert.match(warns[0], /duplicate key "a"/)
  console.warn = realWarn
  console.log('ok   Key Skepticism: duplicate sibling keys warn once per parent')
}

// Memo Amnesia: the factory runs on every render and every run is counted.
{
  console.warn = () => {}
  let runs = 0
  function Memo(props) {
    const obj = jact.usePostIt(() => (runs++, { v: props.v }), [props.v])
    jact.useCallMeMaybe(() => props.v, [props.v])
    return h('i', null, obj.v)
  }
  const before = jact.memoRecomputations()
  jact.renderToString(h(Memo, { v: 1 }))
  jact.renderToString(h(Memo, { v: 1 }))
  assert.equal(runs, 2, 'the factory ran again on every render')
  assert.equal(jact.memoRecomputations() - before, 4, 'usePostIt and useCallMeMaybe are both counted, on both renders')
  console.warn = realWarn
  console.log('ok   Memo Amnesia: every render recomputes and counts')
}
