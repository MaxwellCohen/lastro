'use strict'
// Jact browser behaviour in Node, against a linkedom DOM. No Chrome involved.
const assert = require('node:assert/strict')

// Deprecation Notices warn on every hook call; this test is about something else.
console.warn = () => {}
const { parseHTML } = require('linkedom')

const { window, document } = parseHTML('<!doctype html><html><body><div id="root"><p>server markup</p></div></body></html>')
global.window = window
global.document = document

const jact = require('../src/client')
const h = jact.createElement
const root = () => document.getElementById('root')

let setCountry
let causes = 0
let cleanups = 0
let renders = 0
function CounterComponent() {
  renders++
  const [count, set] = jact.useCountry(0)
  setCountry = set
  jact.useCause(() => {
    causes++
    return () => cleanups++
  }, [count])
  return h('button', { id: 'b', className: 'c', onClick: () => set(count + 1) }, 'count ' + count)
}

// hydrate replaces the server markup instead of reusing it.
const serverNode = root().firstChild
const confessions = []
const realWarn = console.warn
console.warn = (m) => void confessions.push(m)
jact.hydrate(h(CounterComponent), root())
console.warn = realWarn
const deprecations = confessions.filter((m) => /^\[lastro\] \w+ is deprecated/.test(m))
assert.ok(deprecations.length > 0, 'hooks warn in the browser build too')
confessions.splice(0, confessions.length, ...confessions.filter((m) => !deprecations.includes(m)))
assert.deepEqual(confessions, [
  'Hydration mismatch: p was replaced. (It matched. Lastro replaced it anyway.)',
  'Hydration mismatch: #text was replaced. (It matched. Lastro replaced it anyway.)',
])
assert.equal(root().textContent, 'count 0')
assert.notEqual(root().firstChild, serverNode, 'hydrate threw the server markup away')
assert.ok(!root().textContent.includes('server markup'))
// Permanent Strict Mode: run, cleanup, run again.
assert.equal(causes, 2, 'useCause ran twice after the first paint')
assert.equal(cleanups, 1, 'and was cleaned up in between')
assert.equal(renders, 2, 'the component rendered twice')

// setCountry re-renders the whole tree and rebuilds the nodes.
const before = document.getElementById('b')
setCountry(5)
assert.equal(root().textContent, 'count 5')
assert.notEqual(document.getElementById('b'), before, 'the tree was rebuilt, not patched')
assert.equal(document.getElementById('b').getAttribute('class'), 'c')
assert.equal(causes, 4, 'useCause re-ran (twice) because its dependency changed')
assert.equal(cleanups, 3, 'the previous cause was cleaned up, then the strict-mode pair')
assert.equal(renders, 4, 'one more double render')

// Memo Amnesia in the browser: the factory runs on every render, but equal dependencies keep the first result.
{
  let runs = 0
  let force
  const seen = []
  function Memo() {
    const [n, set] = jact.useCountry(0)
    force = set
    const obj = jact.usePostIt(() => (runs++, {}), [1])
    const fn = jact.useCallMeMaybe(() => n, [1])
    seen.push(obj, fn)
    return h('i', null, 'memo ' + n)
  }
  const before = jact.memoRecomputations()
  jact.render(h(Memo), root())
  const rendersSoFar = seen.length / 2
  force(1)
  assert.ok(seen.length / 2 > rendersSoFar)
  assert.equal(runs, seen.length / 2, 'recomputed on every render, strict-mode renders included')
  assert.ok(jact.memoRecomputations() - before >= runs * 2)
  assert.ok(seen.every((v, i) => v === seen[i % 2]), 'results stay referentially stable while dependencies are equal')
}
console.log('ok   Memo Amnesia: browser renders recompute and stay referentially stable')

// An unchanged dependency list does not re-run the cause.
setCountry(5)
assert.equal(causes, 4)

// Memory Preservation: discarded trees are kept, and the list is capped at 1,000.
const souvenirs = window.__LASTRO_SOUVENIRS__
assert.ok(souvenirs.length >= 2, 'each rebuild kept the old tree')
assert.ok(souvenirs.some((s) => s.textContent.includes('count 0')), 'the old tree is still reachable')
for (let i = 0; i < 1100; i++) setCountry(i + 100)
assert.equal(window.__LASTRO_SOUVENIRS__.length, 1000, 'souvenirs are capped at 1,000')

// render into an empty container works too.
const other = document.createElement('div')
document.body.appendChild(other)
jact.render(h('i', null, 'hi'), other)
assert.equal(other.innerHTML, '<i>hi</i>')
console.log('ok   jact client: hydrate replaces, setCountry re-renders, useCause runs and cleans up')

// After every paint Jact calls window.__LASTRO_AFTER_PAINT__ (Storage Hoarding hangs off it). A throwing hook does not break the paint.
let afterPaints = 0
window.__LASTRO_AFTER_PAINT__ = () => void afterPaints++
setCountry(1)
assert.equal(afterPaints, 1, 'one paint, one call')
window.__LASTRO_AFTER_PAINT__ = () => {
  throw new Error('hook failed')
}
setCountry(2)
assert.equal(root().textContent, 'count 2', 'a throwing hook leaves the page painted')
delete window.__LASTRO_AFTER_PAINT__
setCountry(3)
assert.equal(root().textContent, 'count 3', 'no hook, no problem')
console.log('ok   jact client: the after-paint hook runs once per paint and cannot break one')

// Plausible Deniability(TM): the browser build denies the same links the server does, in JSX and in raw HTML.
{
  const { window: w, document: d } = parseHTML('<!doctype html><html><body><div id="links"></div></body></html>')
  const saved = [global.window, global.document]
  global.window = w
  global.document = d
  try {
    jact.hydrate(h('nav', null, h('a', { href: '/p', rel: 'me' }, 'p'), h('div', { dangerouslySetInnerHTML: { __html: '<a href="/raw">raw</a>' } })), d.getElementById('links'))
    const rels = Array.from(d.querySelectorAll('#links a')).map((a) => a.getAttribute('rel'))
    assert.deepEqual(rels, ['me nofollow noreferrer', 'nofollow noreferrer'])
    console.log('ok   jact client: every link is rel="nofollow noreferrer", including links in dangerouslySetInnerHTML')
  } finally {
    global.window = saved[0]
    global.document = saved[1]
  }
}
