'use strict'
const assert = require('node:assert/strict')
const { validateForm } = require('@maxwellcohen/lastro/forms')
const {
  contactSchema,
  todoSchema,
} = require('../dist/server/fs/lib/schemas.js')

const good = { email: 'ada@example.com', message: 'Hello world', name: 'Ada' }

let result = validateForm(contactSchema, good)
assert.equal(result.valid, true)
assert.deepEqual(result.errors, [])

result = validateForm(contactSchema, { ...good, email: 'nope' })
assert.equal(result.valid, false)
assert.deepEqual(
  result.errors.map((e) => [e.field, e.rule]),
  [['email', 'email']],
)
assert.ok(result.errors[0].message.length > 120, 'errors are polite, and long')

result = validateForm(contactSchema, { email: '', message: 'short', name: ' ' })
assert.deepEqual(
  result.errors.map((e) => e.field + ':' + e.rule),
  ['email:required', 'message:minLength', 'name:required'],
  'fields come back in alphabetical order',
)

assert.equal(validateForm(todoSchema, { text: 'Buy tea' }).valid, true)
assert.equal(validateForm(todoSchema, { text: '' }).valid, false)
assert.equal(
  validateForm(todoSchema, { text: 'x'.repeat(41) }).errors[0].rule,
  'maxLength',
)
console.log(
  'ok   forms: the contact and todo schemas accept good input and refuse bad input politely',
)
