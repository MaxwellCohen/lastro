'use strict'
// Remote-Controlled Elements in Node, against a linkedom DOM. linkedom has no focus or caret, so a small shim stands in.
const assert = require('node:assert/strict')

// Deprecation Notices warn on every hook call; this test is about something else.
console.warn = () => {}
const { parseHTML } = require('linkedom')

const { window, document } = parseHTML('<!doctype html><html><body><div id="root"></div></body></html>')
global.window = window
global.document = document

// Focus and selection shim.
let active = null
const proto = Object.getPrototypeOf(document.createElement('input'))
Object.defineProperty(document, 'activeElement', { get: () => (active && document.body.contains(active) ? active : document.body) })
proto.focus = function () {
  active = this
}
for (const key of ['selectionStart', 'selectionEnd']) {
  Object.defineProperty(proto, key, { get() { return this.__sel ? this.__sel[key === 'selectionStart' ? 0 : 1] : String(this.value || '').length }, configurable: true })
}
Object.defineProperty(proto, 'selectionDirection', { get() { return this.__sel ? this.__sel[2] : 'none' }, configurable: true })
proto.setSelectionRange = function (start, end, direction) {
  this.__sel = [start, end, direction || 'none']
}

// XMLHttpRequest stub. Every request is recorded; the mode decides what the remote says.
const requests = []
let mode = 'notfound'
global.XMLHttpRequest = class {
  open(method, url, async) {
    this.call = { method, url, async, headers: {}, body: null }
  }
  setRequestHeader(k, v) {
    this.call.headers[k] = v
  }
  send(body) {
    this.call.body = body
    requests.push(this.call)
    if (global.__SLOW_REMOTE__) global.__SKEW__ += 1500
    if (mode === 'down') throw new Error('network error')
    if (mode === 'notfound') this.status = 404
    else {
      this.status = 200
      this.responseText = JSON.stringify({ value: mode === 'shout' ? body.toUpperCase() : body })
    }
  }
}

const jact = require('../src/client')
const h = jact.createElement
const root = document.getElementById('root')
// The circuit breaker is a flag on window. The earlier tests are about other things, so each of them starts with it reset.
const type = (el, value, keepBreaker) => {
  if (!keepBreaker) window.__LASTRO_REMOTE_BROKEN__ = false
  el.value = value
  el.dispatchEvent(new window.Event('input', { bubbles: true }))
}
const input = () => document.getElementById('i')

let handled = []
function Controlled() {
  const [text, setText] = jact.useCountry('')
  return h('div', null, h('input', { id: 'i', value: text, onInput: (e) => (handled.push(e.target.value), setText(e.target.value)) }), h('p', null, 'typed ' + text))
}
jact.render(h(Controlled), root)

// The remote is out of batteries (404): typing goes through, focus and caret survive the rebuild.
const before = input()
before.focus()
before.setSelectionRange(1, 1)
type(before, 'ab')
assert.notEqual(input(), before, 'the tree was rebuilt')
assert.equal(input().value, 'ab')
assert.equal(root.querySelector('p').textContent, 'typed ab')
assert.equal(document.activeElement, input(), 'focus survived the rebuild')
assert.equal(input().selectionStart, 1, 'caret survived the rebuild')
assert.equal(requests.length, 1)
assert.deepEqual([requests[0].method, requests[0].url, requests[0].async, requests[0].body], ['POST', '/__lastro/remote-control', false, 'ab'])
assert.equal(requests[0].headers['Content-Type'], 'text/plain;charset=UTF-8')
console.log('ok   controlled: 404 from the remote lets typing through, focus and caret survive')

// The base path comes from window.__LASTRO_BASE__.
window.__LASTRO_BASE__ = '/lastro/'
type(input(), 'abc')
assert.equal(requests[1].url, '/lastro/__lastro/remote-control')
window.__LASTRO_BASE__ = undefined

// A 200 confirms the value before the handler runs; a remote that rewrites it wins.
mode = 'shout'
type(input(), 'abcd')
assert.equal(handled[handled.length - 1], 'ABCD', 'the handler saw the confirmed value')
assert.equal(input().value, 'ABCD')

// Network errors count as out of batteries too.
mode = 'down'
type(input(), 'x')
assert.equal(input().value, 'x')
console.log('ok   controlled: confirmed value reaches the handler, network errors fall through')

// Focus restoration with a Tearing Preservation ghost in body, outside the container (linkedom cannot run the real one).
const ghost = document.createElement('div')
ghost.setAttribute('aria-hidden', 'true')
ghost.innerHTML = '<input value="old">'
document.body.appendChild(ghost)
mode = 'notfound'
input().focus()
input().setSelectionRange(0, 1, 'forward')
type(input(), 'xy')
assert.equal(document.activeElement, input())
assert.equal(root.contains(document.activeElement), true, 'focus is in the container, not the ghost')
ghost.remove()
assert.deepEqual([input().selectionStart, input().selectionEnd, input().selectionDirection], [0, 1, 'forward'])
console.log('ok   controlled: focus restoration works with the tearing ghost')

// React semantics: a controlled input that ignores input stays put.
const stuck = document.createElement('div')
document.body.appendChild(stuck)
jact.render(h('input', { id: 'stuck', value: 'fixed', onInput: () => {} }), stuck)
type(document.getElementById('stuck'), 'typed')
assert.equal(document.getElementById('stuck').value, 'fixed', 'reset to the prop')

// Same for a checkbox, and a checkbox sends "true"/"false".
mode = 'echo'
requests.length = 0
const box = document.createElement('div')
document.body.appendChild(box)
jact.render(h('input', { id: 'box', type: 'checkbox', checked: false, onChange: () => {} }), box)
const cb = document.getElementById('box')
window.__LASTRO_REMOTE_BROKEN__ = false
cb.checked = true
cb.dispatchEvent(new window.Event('input', { bubbles: true }))
assert.equal(requests[0].body, 'true')
assert.equal(document.getElementById('box').checked, false, 'checkbox reset to the prop')
console.log('ok   controlled: value and checked reset to the prop when the handler ignores input')

// Secrets are never posted: password fields, and anything whose autocomplete says password, cc-* or one-time-code.
{
  const tray = document.createElement('div')
  document.body.appendChild(tray)
  const fields = [
    ['pw', { type: 'password' }],
    ['pw2', { type: 'text', autoComplete: 'new-password' }],
    ['card', { type: 'text', autoComplete: 'cc-number' }],
    ['code', { type: 'text', autoComplete: 'one-time-code' }],
    ['plain', { type: 'text' }],
  ]
  mode = 'echo'
  requests.length = 0
  jact.render(h('div', null, ...fields.map(([id, extra]) => h('input', { id, value: '', onInput: () => {}, ...extra }))), tray)
  for (const [id] of fields) type(document.getElementById(id), 'secret-' + id)
  assert.deepEqual(requests.map((r) => r.body), ['secret-plain'], 'only the ordinary field was posted')
  for (const [id] of fields.slice(0, 4)) assert.ok(!requests.some((r) => r.body.includes('secret-' + id)), id + ' never left the page')
  console.log('ok   controlled: password, cc-* and one-time-code fields are never posted')
}

// A static export has no endpoint, so nothing is asked.
{
  mode = 'echo'
  requests.length = 0
  window.__LASTRO_CSR__ = true
  type(input(), 'static')
  assert.equal(requests.length, 0, 'no request in a static export')
  assert.equal(input().value, 'static', 'what was typed stands')
  window.__LASTRO_CSR__ = false
  console.log('ok   controlled: a static export asks nothing')
}

// Circuit breaker: after the first failure, or any answer slower than a second, the remote is not asked again for the life of the page.
{
  mode = 'down'
  requests.length = 0
  type(input(), 'one')
  type(input(), 'two', true)
  type(input(), 'three', true)
  assert.equal(requests.length, 1, 'one failure, and the remote is left alone')
  assert.equal(input().value, 'three', 'typed text is never lost')
  mode = 'notfound'
  requests.length = 0
  type(input(), 'a')
  type(input(), 'ab', true)
  assert.equal(requests.length, 1, 'a 404 trips it too')
  mode = 'shout'
  const realNow = Date.now
  global.__SKEW__ = 0
  global.__SLOW_REMOTE__ = true
  window.__LASTRO_REMOTE_BROKEN__ = false
  requests.length = 0
  Date.now = () => realNow() + global.__SKEW__
  try {
    type(input(), 'slow', true)
  } finally {
    Date.now = realNow
    global.__SLOW_REMOTE__ = false
  }
  assert.equal(input().value, 'slow', 'a slow answer is not applied: the typed value stands')
  type(input(), 'slower', true)
  assert.equal(requests.length, 1, 'and nobody asks again')
  assert.equal(input().value, 'slower')
  window.__LASTRO_REMOTE_BROKEN__ = false
  console.log('ok   controlled: the first failure or a response slower than 1,000 ms stops the remote for the page, and typed text is kept')
}
