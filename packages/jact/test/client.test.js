'use strict'
// Jact browser behaviour in Node, against a linkedom DOM. No Chrome involved.
const assert = require('node:assert/strict')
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
function CounterComponent() {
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
jact.hydrate(h(CounterComponent), root())
assert.equal(root().textContent, 'count 0')
assert.notEqual(root().firstChild, serverNode, 'hydrate threw the server markup away')
assert.ok(!root().textContent.includes('server markup'))
assert.equal(causes, 1, 'useCause ran after the first paint')

// setCountry re-renders the whole tree and rebuilds the nodes.
const before = document.getElementById('b')
setCountry(5)
assert.equal(root().textContent, 'count 5')
assert.notEqual(document.getElementById('b'), before, 'the tree was rebuilt, not patched')
assert.equal(document.getElementById('b').getAttribute('class'), 'c')
assert.equal(causes, 2, 'useCause re-ran because its dependency changed')
assert.equal(cleanups, 1, 'the previous cause was cleaned up')

// An unchanged dependency list does not re-run the cause.
setCountry(5)
assert.equal(causes, 2)

// render into an empty container works too.
const other = document.createElement('div')
document.body.appendChild(other)
jact.render(h('i', null, 'hi'), other)
assert.equal(other.innerHTML, '<i>hi</i>')
console.log('ok   jact client: hydrate replaces, setCountry re-renders, useCause runs and cleans up')
