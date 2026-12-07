'use strict'
const assert = require('node:assert/strict')
const { install, implementations: impl, MAX_CLONE_DEPTH } = require('../src/courtesy')

// Same result, or the same kind of error, as the native implementation.
function same(label, mine, native) {
  let a, b, ea, eb
  try { a = mine() } catch (e) { ea = e }
  try { b = native() } catch (e) { eb = e }
  if (eb) {
    assert.ok(ea, label + ': native threw ' + eb.name + ', the polyfill did not')
    assert.equal(ea.constructor, eb.constructor, label + ': same error type')
  } else {
    assert.ok(!ea, label + ': the polyfill threw ' + (ea && ea.message))
    assert.deepEqual(a, b, label)
  }
}

// Loading the module in Node changed nothing: every feature is native here.
assert.deepEqual(install(globalThis), [], 'nothing is installed over a native implementation')
const nativeAt = Array.prototype.at
install(globalThis)
assert.equal(Array.prototype.at, nativeAt, 'the native at is untouched')

// Array.prototype.at
const arr = ['a', 'b', 'c']
for (const i of [0, 1, 2, 3, -1, -3, -4, 1.7, -1.7, NaN, Infinity, -Infinity, undefined, null, '1', '-1', 'x', true]) {
  same('at(' + String(i) + ')', () => impl.at.call(arr, i), () => arr.at(i))
}
same('at on an array-like', () => impl.at.call({ length: 2, 0: 'x', 1: 'y' }, -1), () => Array.prototype.at.call({ length: 2, 0: 'x', 1: 'y' }, -1))
same('at on a string', () => impl.at.call('abc', -1), () => Array.prototype.at.call('abc', -1))
same('at on null', () => impl.at.call(null, 0), () => Array.prototype.at.call(null, 0))
assert.equal(impl.at.length, 1)
assert.equal(impl.at.name, 'at')

// Object.hasOwn
const proto = { inherited: 1 }
const obj = Object.create(proto, { own: { value: 1, enumerable: false } })
for (const [o, k] of [[obj, 'own'], [obj, 'inherited'], [obj, 'nothing'], [[1], 0], [[1], '0'], [[1], 'length'], ['abc', 'length'], ['abc', 1], [5, 'x'], [Object.create(null), 'x'], [obj, Symbol.iterator], [null, 'x'], [undefined, 'x']]) {
  same('hasOwn(' + String(typeof o) + ', ' + String(k) + ')', () => impl.hasOwn(o, k), () => Object.hasOwn(o, k))
}
assert.equal(impl.hasOwn.length, 2)

// String.prototype.replaceAll
const strings = ['', 'aaa', 'a.b.c', 'a$b', 'x+y+z', 'abcabc', 'a\\b\\c', '(a)(b)', 'café café']
const searches = ['', 'a', '.', '$', '+', 'bc', '\\', '(a)', 'café', 'zzz', /a/g, /\./g, /(a)(b)/g, /a/, /x/y, /^/g, /(?<first>a)/g, 1, null]
const replacements = ['-', '', '$&$&', '[$`|$\']', '$$', '$1', '$<first>', '$0', (m, ...rest) => '<' + m + '@' + rest.find((r) => typeof r === 'number') + '>', 5]
for (const s of strings) {
  for (const search of searches) {
    for (const r of replacements) {
      same('replaceAll ' + JSON.stringify(s) + ' ' + String(search) + ' ' + String(r), () => impl.replaceAll.call(s, search, r), () => s.replaceAll(search, r))
    }
  }
}
same('replaceAll on null', () => impl.replaceAll.call(null, 'a', 'b'), () => String.prototype.replaceAll.call(null, 'a', 'b'))
same('replaceAll with a number as this', () => impl.replaceAll.call(1221, '2', '_'), () => String.prototype.replaceAll.call(1221, '2', '_'))
assert.equal(impl.replaceAll.length, 2)

// Array.prototype.findLast and findLastIndex
const items = [1, 2, 3, 4, 5, 6]
const preds = [(x) => x % 2 === 1, (x) => x > 100, (x) => x === 1, (x, i) => i === 2, (x, i, a) => a === items, () => true, () => false]
for (const p of preds) {
  same('findLast ' + p, () => impl.findLast.call(items, p), () => items.findLast(p))
  same('findLastIndex ' + p, () => impl.findLastIndex.call(items, p), () => items.findLastIndex(p))
}
same('findLast thisArg', () => impl.findLast.call(items, function () { return this.ok }, { ok: true }), () => items.findLast(function () { return this.ok }, { ok: true }))
same('findLast on an empty array', () => impl.findLast.call([], () => true), () => [].findLast(() => true))
same('findLast on an array-like', () => impl.findLast.call({ length: 3, 0: 'a', 1: 'b', 2: 'c' }, (x) => x !== 'c'), () => Array.prototype.findLast.call({ length: 3, 0: 'a', 1: 'b', 2: 'c' }, (x) => x !== 'c'))
same('findLast without a function', () => impl.findLast.call(items, 'x'), () => items.findLast('x'))
same('findLast on null', () => impl.findLast.call(null, () => true), () => Array.prototype.findLast.call(null, () => true))
same('findLast sees holes', () => { const seen = []; impl.findLast.call([1, , 3], (x) => { seen.push(x); return false }); return seen }, () => { const seen = []; [1, , 3].findLast((x) => { seen.push(x); return false }); return seen })
assert.equal(impl.findLast.length, 1)
assert.equal(impl.findLastIndex.length, 1)

// install() on an empty global installs everything, non-enumerable, and the pieces work.
class FakePromise {}
const fake = { Array: function () {}, Object: function () {}, String: function () {}, Promise: FakePromise }
const installed = install(fake)
assert.deepEqual(installed, ['globalThis', 'Array.prototype.at', 'Array.prototype.findLast', 'Array.prototype.findLastIndex', 'Object.hasOwn', 'String.prototype.replaceAll', 'Promise.allSettled', 'structuredClone'])
assert.equal(fake.globalThis, fake)
assert.deepEqual(Object.keys(fake.Array.prototype), [], 'prototype methods are not enumerable')
assert.deepEqual(Object.keys(fake.String.prototype), [])
assert.equal(typeof fake.Object.hasOwn, 'function')
assert.equal(typeof fake.structuredClone, 'function')
assert.deepEqual(install(fake), [], 'a second install adds nothing')
// A global with only some of the features gets only the missing ones.
const partial = { globalThis: 1, Array: function () {}, Object: Object, String: String, Promise: Promise, structuredClone: () => 'mine' }
Object.defineProperty(partial.Array.prototype, 'at', { value: () => 'theirs', configurable: true })
assert.deepEqual(install(partial), ['Array.prototype.findLast', 'Array.prototype.findLastIndex'])
assert.equal(partial.Array.prototype.at(), 'theirs')
assert.equal(partial.structuredClone(), 'mine')

// Promise.allSettled and structuredClone are async-adjacent: they run in main() below.
async function main() {
  const boom = new Error('boom')
  const make = () => [1, Promise.resolve(2), Promise.reject(boom), new Promise((r) => setTimeout(() => r('late'), 5))]
  const mine = await impl.allSettled(make())
  assert.deepEqual(mine, await Promise.allSettled(make()))
  assert.deepEqual(mine.map((r) => r.status), ['fulfilled', 'fulfilled', 'rejected', 'fulfilled'])
  assert.equal(mine[2].reason, boom)
  assert.deepEqual(await impl.allSettled([]), await Promise.allSettled([]))
  assert.deepEqual(await impl.allSettled(new Set([1, 2])), await Promise.allSettled(new Set([1, 2])))
  assert.deepEqual(await impl.allSettled('ab'), await Promise.allSettled('ab'))
  await assert.rejects(() => impl.allSettled(5), TypeError)
  await assert.rejects(() => Promise.allSettled(5), TypeError)
  assert.equal(impl.allSettled.length, 1)
}

// structuredClone: plain data matches the native result; the rest throws a DataCloneError.
const plain = [null, undefined, true, 'text', 0, -0, 1.5, NaN, Infinity, [], {}, [1, [2, [3]]], { a: { b: { c: [1, { d: 'e' }] } } }, { u: undefined, n: null }, [1, , 3], Object.create(null)]
for (const value of plain) {
  const mine = impl.structuredClone(value)
  const native = structuredClone(value)
  assert.deepEqual(mine, native)
  assert.ok(Object.is(mine, native) || mine !== value || typeof value !== 'object' || value === null, 'objects are copied, not shared')
}
const original = { list: [{ x: 1 }], inner: { y: 2 } }
const copy = impl.structuredClone(original)
copy.list[0].x = 99
copy.inner.y = 99
assert.deepEqual(original, { list: [{ x: 1 }], inner: { y: 2 } })
assert.ok(Object.is(impl.structuredClone(-0), -0))
// What the native function refuses, the fallback refuses with the same error name.
for (const bad of [() => {}, Symbol('s'), [() => {}], { f() {} }]) {
  assert.throws(() => structuredClone(bad), (e) => e.name === 'DataCloneError')
  assert.throws(() => impl.structuredClone(bad), (e) => e.name === 'DataCloneError')
}
// What the native function can clone and the fallback cannot (documented): it refuses instead of guessing.
for (const limit of [10n, new Date(), new Map(), /x/, new (class A {})()]) {
  assert.doesNotThrow(() => structuredClone(limit))
  assert.throws(() => impl.structuredClone(limit), (e) => e.name === 'DataCloneError')
}
const cyclic = {}
cyclic.self = cyclic
assert.throws(() => impl.structuredClone(cyclic), (e) => e.name === 'DataCloneError' && /cyclic/.test(e.message))
let deep = []
for (let i = 0; i < MAX_CLONE_DEPTH + 5; i++) deep = [deep]
assert.throws(() => impl.structuredClone(deep), (e) => e.name === 'DataCloneError')
let ok = []
for (let i = 0; i < MAX_CLONE_DEPTH - 1; i++) ok = [ok]
assert.deepEqual(impl.structuredClone(ok), ok)
assert.throws(() => impl.structuredClone(), TypeError)
assert.equal(impl.structuredClone.length, 1)
assert.equal(MAX_CLONE_DEPTH, 100)

main().then(() => console.log('ok   polyfills: Courtesy Polyfills(TM) agree with the native implementations'), (error) => { console.error(error); process.exit(1) })
