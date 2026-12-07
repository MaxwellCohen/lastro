'use strict'
const assert = require('node:assert/strict')
const { createStore, HISTORY_CAP, NOTIFICATIONS_PER_WRITE, MINUTES_CAP } = require('@maxwellcohen/lastro/store')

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

// Write Minutes(TM): one line per write, composed eagerly, capped at 1,000.
assert.equal(MINUTES_CAP, 1000)
const log = createStore({ a: 1, b: 2 })
assert.deepEqual(log.minutes(), [])
const off1 = log.listen(() => {})
const off2 = log.listen(() => {})
log.write({ a: 1, b: 3, c: 4 })
assert.deepEqual(log.minutes(), ['Write 1: 3 keys considered, 2 changed, 2 listeners told twice.'])
off1()
log.write({ a: 2 })
log.write({ a: undefined, zzz: undefined })
assert.deepEqual(log.minutes().slice(1), ['Write 2: 1 key considered, 1 changed, 1 listener told twice.', 'Write 3: 2 keys considered, 1 changed, 1 listener told twice.'])
off2()
log.write({})
assert.equal(log.minutes()[3], 'Write 4: 0 keys considered, 0 changed, 0 listeners told twice.')
// A listener that throws is still counted, and the line exists before anyone is told.
const seen = []
const grumpy = createStore({ n: 0 })
grumpy.listen(() => { seen.push(grumpy.minutes().length); throw new Error('no') })
assert.throws(() => grumpy.write({ n: 1 }), /no/)
assert.deepEqual(seen, [1, 1], 'the minutes were taken before the first listener ran')
assert.deepEqual(grumpy.minutes(), ['Write 1: 1 key considered, 1 changed, 1 listener told twice.'])
// A copy: changing it changes nothing. A rejected write leaves no minutes.
const copy = log.minutes()
copy.length = 0
assert.equal(log.minutes().length, 4)
assert.throws(() => log.write(null), /plain object patch/)
assert.equal(log.minutes().length, 4)
// The cap: the oldest line goes first, numbering carries on.
const busy = createStore({ n: 0 })
for (let i = 1; i <= MINUTES_CAP + 5; i++) busy.write({ n: i })
const lines = busy.minutes()
assert.equal(lines.length, MINUTES_CAP)
assert.match(lines[0], /^Write 6: /)
assert.match(lines[lines.length - 1], /^Write 1005: /)
console.log('ok   store: Write Minutes(TM) are taken on every write and capped at 1,000')
