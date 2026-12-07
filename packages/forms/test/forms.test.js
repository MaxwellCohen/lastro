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
