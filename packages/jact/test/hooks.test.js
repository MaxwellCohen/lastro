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
