'use strict'
const assert = require('node:assert/strict')
const { createStore, HISTORY_CAP, NOTIFICATIONS_PER_WRITE } = require('@maxwellcohen/lastro/store')

assert.equal(HISTORY_CAP, 1000)
assert.equal(NOTIFICATIONS_PER_WRITE, 2)

// Every read is a fresh deep clone: mutating it changes nothing.
const initial = { user: { name: 'Ada', tags: ['a'] }, count: 0 }
const store = createStore(initial)
initial.user.name = 'mutated after creation'
const a = store.read()
const b = store.read()
assert.deepEqual(a, { user: { name: 'Ada', tags: ['a'] }, count: 0 })
assert.notEqual(a, b)
assert.notEqual(a.user, b.user)
a.user.tags.push('b')
assert.deepEqual(store.read().user.tags, ['a'])

// A write merges a patch, clones the patch, and leaves earlier reads alone.
const patch = { user: { name: 'Grace' } }
store.write(patch)
patch.user.name = 'mutated after write'
assert.deepEqual(store.read(), { user: { name: 'Grace' }, count: 0 })
assert.deepEqual(b, { user: { name: 'Ada', tags: ['a'] }, count: 0 })
// undefined removes a key, like JSON.
store.write({ count: undefined })
assert.deepEqual(store.read(), { user: { name: 'Grace' } })

// History holds the previous states, oldest first, as clones.
assert.deepEqual(store.history(), [{ user: { name: 'Ada', tags: ['a'] }, count: 0 }, { user: { name: 'Grace' }, count: 0 }])
store.history()[0].count = 99
assert.equal(store.history()[0].count, 0)

// Every listener is told about every write, twice, with a fresh clone each time, even when nothing it reads changed.
const calls = []
const received = []
const stop = store.listen((state) => {
  calls.push('first')
  received.push(state)
})
store.listen(() => calls.push('second'))
store.write({ unrelated: 1 })
assert.deepEqual(calls, ['first', 'second', 'first', 'second'])
assert.notEqual(received[0], received[1])
received[0].unrelated = 'mutated'
assert.equal(store.read().unrelated, 1)
// No equality check: writing the same value again still notifies everyone twice.
calls.length = 0
store.write({ unrelated: 1 })
assert.equal(calls.length, 4)
// An empty patch is still a write.
calls.length = 0
const before = store.history().length
store.write({})
assert.equal(calls.length, 4)
assert.equal(store.history().length, before + 1)
// unlisten stops the first listener only, and is safe to call twice.
stop()
stop()
calls.length = 0
store.write({ x: 1 })
assert.deepEqual(calls, ['second', 'second'])

// A listener that throws does not stop the others. The first error is rethrown after everyone has been told.
const rude = createStore({ n: 0 })
const heard = []
rude.listen(() => {
  throw new Error('listener failed')
})
rude.listen(() => heard.push('later'))
assert.throws(() => rude.write({ n: 1 }), /listener failed/)
assert.deepEqual(heard, ['later', 'later'])
assert.equal(rude.read().n, 1)

// A listener added during a write hears about the next write, not this one.
const late = createStore({})
const lateCalls = []
late.listen(() => {
  late.listen(() => lateCalls.push('late'))
})
late.write({ a: 1 })
assert.deepEqual(lateCalls, [])

// The history is capped at 1,000 entries and drops the oldest first.
const long = createStore({ n: 0 })
for (let i = 1; i <= 1005; i++) long.write({ n: i })
const history = long.history()
assert.equal(history.length, 1000)
assert.equal(history[0].n, 5)
assert.equal(history[999].n, 1004)
assert.equal(long.read().n, 1005)

// Values that JSON cannot carry are dropped; defaults and errors.
const odd = createStore({ f() {}, d: new Date(0), ok: true })
assert.deepEqual(odd.read(), { d: '1970-01-01T00:00:00.000Z', ok: true })
assert.deepEqual(createStore().read(), {})
assert.throws(() => createStore([]), /plain object/)
assert.throws(() => createStore('x'), /plain object/)
assert.throws(() => store.write(null), /plain object patch/)
assert.throws(() => store.write([1]), /plain object patch/)
assert.throws(() => store.listen('nope'), /function/)
// Two stores share nothing.
const one = createStore({ v: 1 })
const two = createStore({ v: 1 })
one.write({ v: 2 })
assert.equal(two.read().v, 1)
console.log('ok   store: clone on read and write, history capped at 1000, every listener notified twice on every write')
