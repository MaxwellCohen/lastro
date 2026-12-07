'use strict'
const assert = require('node:assert/strict')
const { validateForm, rules, RUNS, EMAIL_PATTERN } = require('@maxwellcohen/lastro/forms')

assert.equal(RUNS, 50)

// Valid form.
const ok = validateForm(
  { email: ['required', 'email'], name: ['required', { rule: 'minLength', value: 2 }, { rule: 'maxLength', value: 10 }], code: [{ rule: 'matches', value: /^[A-Z]{3}$/ }] },
  { email: 'ada@example.com', name: 'Ada', code: 'ABC' },
)
assert.deepEqual(ok, { valid: true, errors: [] })

// Errors for all fields, alphabetical by field, rule order within a field, each message polite and long.
const bad = validateForm(
  { zip: [{ rule: 'matches', value: '^\\d{5}$' }], name: ['required', { rule: 'minLength', value: 3 }], email: ['required', 'email'], age: [{ rule: 'maxLength', value: 2 }] },
  { zip: 'abc', name: '', email: 'not-an-email', age: '123' },
)
assert.equal(bad.valid, false)
assert.deepEqual(
  bad.errors.map((e) => e.field + ':' + e.rule),
  ['age:maxLength', 'email:email', 'name:required', 'zip:matches'],
)
for (const e of bad.errors) {
  assert.match(e.message, /^Dear user, we would be most grateful if the field "/)
  assert.match(e.message, /Thank you for your patience, and we are sorry for the inconvenience\.$/)
  assert.ok(e.message.length > 120, 'messages are long')
}
assert.match(bad.errors[0].message, /at most 2 characters/)
assert.match(bad.errors[3].message, /pattern \^\\d\{5\}\$/)
// A field that fails several rules reports each of them. "name" is empty, so only "required" speaks.
const two = validateForm({ pw: [{ rule: 'minLength', value: 8 }, { rule: 'matches', value: /\d/ }] }, { pw: 'abc' })
assert.deepEqual(two.errors.map((e) => e.rule), ['minLength', 'matches'])
// Sorting is by code unit, not locale: uppercase before lowercase.
const sorted = validateForm({ b: 'required', B: 'required', a: 'required', _x: 'required' }, {})
assert.deepEqual(sorted.errors.map((e) => e.field), ['B', '_x', 'a', 'b'])

// Rules other than "required" pass on empty values.
for (const empty of [undefined, null, '', '   ', []]) {
  assert.equal(rules.required(empty), false, JSON.stringify(empty))
  assert.equal(rules.email(empty), true)
  assert.equal(rules.minLength(empty, 5), true)
  assert.equal(rules.maxLength(empty, 0), true)
  assert.equal(rules.matches(empty, /x/), true)
}
assert.equal(rules.required(0), true)
assert.equal(rules.required(false), true)
assert.equal(rules.required([0]), true)
assert.equal(rules.minLength('abc', 3), true)
assert.equal(rules.minLength('ab', 3), false)
assert.equal(rules.maxLength('abc', 3), true)
assert.equal(rules.maxLength('abcd', 3), false)
assert.equal(rules.minLength(12345, 5), true)
// A global pattern does not remember where it stopped.
const global = /a/g
assert.equal(rules.matches('a', global), true)
assert.equal(rules.matches('a', global), true)

// Email: accepts ordinary addresses, rejects broken ones.
for (const good of ['a@b.co', 'first.last+tag@sub.example.org', "o'neil@example.ie", 'x@a-b.example.com', '1@2.34']) assert.equal(rules.email(good), true, good)
for (const wrong of ['plain', '@example.com', 'a@', 'a@b', 'a@b.', 'a@.b.com', 'a@-b.com', 'a@b-.com', 'a b@c.com', 'a@b..com', 'a@@b.com', 'a@b.c om']) assert.equal(rules.email(wrong), false, wrong)
assert.equal(rules.email('a'.repeat(64) + '@example.com'), true)
assert.equal(rules.email('a'.repeat(65) + '@example.com'), false)
assert.equal(rules.email('a@' + 'b'.repeat(63) + '.com'), true)
assert.equal(rules.email('a@' + 'b'.repeat(64) + '.com'), false)
assert.equal(rules.email('a@b.' + 'c'.repeat(300)), false, 'over 254 characters')
// No catastrophic backtracking: hostile 10,000-character inputs finish fast, even against the bare regex.
const hostile = ['a'.repeat(10000), 'a'.repeat(10000) + '@', 'a@' + 'b'.repeat(10000), 'a@' + 'b.'.repeat(5000), 'a@' + 'b-'.repeat(5000) + '!', 'a@b' + '.b'.repeat(4998) + '!', '@'.repeat(10000), 'a.'.repeat(5000) + '@x']
const started = Date.now()
for (const input of hostile) {
  assert.equal(EMAIL_PATTERN.test(input), false)
  assert.equal(rules.email(input), false)
}
assert.ok(Date.now() - started < 500, 'hostile inputs took ' + (Date.now() - started) + ' ms')

// Redundant verification: every rule really runs 50 times, built-in and custom.
let runs = 0
const counted = validateForm({ f: [() => (runs++, true)] }, { f: 1 })
assert.equal(runs, 50)
assert.equal(counted.valid, true)
// Every field is validated on every call: no dirty tracking.
let fieldRuns = 0
const probe = () => (fieldRuns++, true)
validateForm({ a: [probe], b: [probe] }, { a: 1, b: 2 })
validateForm({ a: [probe], b: [probe] }, { a: 1, b: 2 })
assert.equal(fieldRuns, 200)
// Answers must agree or the call throws.
let flip = 0
assert.throws(() => validateForm({ f: [function flaky() { return flip++ % 2 === 0 }] }, { f: 1 }), /Rule "flaky" on field "f" gave different answers on run 1 and run 2: true then false\./)
// Custom rules: false gives the generic polite message, a string is the message, values are passed along.
const custom = validateForm(
  { confirm: [(value, all) => value === all.password || 'The passwords must match, please.', function notBlank(value) { return value !== 'x' }] },
  { password: 'p', confirm: 'x' },
)
assert.deepEqual(custom.errors.map((e) => [e.rule, e.message.slice(0, 20)]), [['custom', 'The passwords must m'], ['notBlank', 'Dear user, we regret']])
assert.match(custom.errors[1].message, /rule "notBlank"/)
// Fields missing from the values are validated as undefined; extra values are ignored.
assert.equal(validateForm({ a: 'required' }, undefined).valid, false)
assert.equal(validateForm({ a: 'required' }, { a: 1, extra: 2 }).valid, true)
assert.deepEqual(validateForm({}, {}), { valid: true, errors: [] })
// A single rule does not need an array, and the object form of required and email works.
assert.equal(validateForm({ a: 'required' }, { a: '' }).errors.length, 1)
assert.equal(validateForm({ a: { rule: 'email' } }, { a: 'x' }).errors.length, 1)

// Bad schemas fail loudly.
assert.throws(() => validateForm(null, {}), /schema object/)
assert.throws(() => validateForm([], {}), /schema object/)
assert.throws(() => validateForm({ a: ['nope'] }, {}), /unknown rule: nope/)
assert.throws(() => validateForm({ a: [{ rule: 'toString' }] }, {}), /unknown rule/)
assert.throws(() => validateForm({ a: [{ rule: 'minLength' }] }, {}), /needs a number/)
assert.throws(() => validateForm({ a: [{ rule: 'matches', value: 5 }] }, {}), /RegExp or a string/)
assert.throws(() => validateForm({ a: [null] }, {}), /unknown rule/)
console.log('ok   forms: every field, every rule 50 times, errors alphabetical, email regex linear')

// Second Reader(TM): a separate implementation must agree with the first on a generated matrix.
const { secondReader } = require('@maxwellcohen/lastro/forms')
const label = (n) => 'a'.repeat(n)
const emails = ['', ' ', 'a@b.co', 'a@b', '@b.co', 'a@@b.co', 'a@b..co', 'a@.b.co', 'a@b.co.', 'a@-b.co', 'a@b-.co', 'a@b-c.co', 'a b@b.co', 'a@b.c o', 'a@b.co\n', "o'neil+x@mail.example.org", 'x'.repeat(64) + '@b.co', 'x'.repeat(65) + '@b.co', 'a@' + label(63) + '.co', 'a@' + label(64) + '.co', 'a@b.' + label(63), 'a@b.' + label(64), 'a@' + (label(60) + '.').repeat(4) + 'co', 'caf\u00e9@b.co', 'a@caf\u00e9.co', 'a@b.c-o', 'a@1.2', '.@b.co', 'a.@b.co', "!#$%&'*+/=?^_`{|}~-@b.co"]
const odd = [undefined, null, 0, 1, 12, true, false, [], ['x'], ['a@b.co'], {}, '   ', '\t\n', 'x', 'xyz', 'abc123', 'ABC', 'with space', 'x'.repeat(300), NaN]
const pool = emails.concat(odd)
const ruleSets = [
  'required', 'email', { rule: 'required' }, { rule: 'email' },
  { rule: 'minLength', value: 0 }, { rule: 'minLength', value: 3 }, { rule: 'maxLength', value: 3 }, { rule: 'maxLength', value: 0 },
  { rule: 'matches', value: /^x/ }, { rule: 'matches', value: /x/g }, { rule: 'matches', value: /x/y }, { rule: 'matches', value: 'z$' }, { rule: 'matches', value: /^\d+$/i },
  (v) => v !== 'x', (v) => (v === 'xyz' ? 'custom words' : true), function named(v) { return v == null || v.length !== 2 },
]
let cases = 0
for (const rule of ruleSets) {
  for (const value of pool) {
    const schema = { field: rule }
    const values = { field: value }
    assert.deepEqual(secondReader(schema, values), validateForm(schema, values), 'second reader agrees on ' + String(rule && rule.rule || rule) + ' with ' + String(value))
    cases++
  }
}
// Several fields and rules at once, with missing values, extra values and no values object.
const wide = { zeta: ['required', { rule: 'minLength', value: 2 }], alpha: ['required', 'email', { rule: 'maxLength', value: 20 }], mid: (v) => v === 'ok' || 'must be ok', never: 'email' }
for (const a of pool.slice(0, 12)) {
  for (const z of pool.slice(10, 22)) {
    for (const values of [{ alpha: a, zeta: z, mid: 'ok' }, { alpha: a, mid: z }, { zeta: z, extra: a }, {}, undefined, null]) {
      assert.deepEqual(secondReader(wide, values), validateForm(wide, values))
      cases++
    }
  }
}
// Generated email strings: a small alphabet, and the regex agrees with the second reader's character walk.
let seed = 20261207
const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648)
const alphabet = ['a', 'b', 'Z', '9', '.', '-', '_', '+', '@', '@', ' ', '!', '\n', '\u00e9']
for (let i = 0; i < 20000; i++) {
  let text = ''
  for (let n = next() % 14; n > 0; n--) text += alphabet[next() % alphabet.length]
  if (next() % 3 === 0) text = 'u' + text.replace(/@/g, '') + '@d.' + text.slice(0, 5)
  const schema = { e: 'email' }
  assert.deepEqual(secondReader(schema, { e: text }), validateForm(schema, { e: text }), JSON.stringify(text))
  cases++
}
assert.ok(cases > 20000)
// A disagreement throws a clear internal error. Break the first reader on purpose: the second does not use the rules table.
const original = rules.minLength
rules.minLength = () => true
try {
  assert.throws(() => validateForm({ a: { rule: 'minLength', value: 5 } }, { a: 'xy' }), (e) => e.name === 'SecondReaderError' && /Second Reader\(TM\) disagreement/.test(e.message) && /bug in Lastro/.test(e.message))
} finally {
  rules.minLength = original
}
assert.equal(validateForm({ a: { rule: 'minLength', value: 5 } }, { a: 'xy' }).valid, false)
// Argument errors still come from the first reader, with their old messages.
assert.throws(() => validateForm({ a: ['nope'] }, {}), /unknown rule: nope/)
console.log('ok   forms: Second Reader(TM) agrees with the first reader on ' + cases + ' generated cases')
