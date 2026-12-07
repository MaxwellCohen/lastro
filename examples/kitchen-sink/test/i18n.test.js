'use strict'
const assert = require('node:assert/strict')
const { t } = require('../dist/server/fs/lib/messages.js')

assert.equal(
  t('greeting', { name: 'Ada' }),
  'Hello, Ada. Thank you for waiting.',
)
assert.equal(t('letters', { count: 1 }), 'Your name has 1 letter.')
assert.equal(t('letters', { count: 3 }), 'Your name has 3 letters.')
assert.equal(t('letters', { count: 0 }), 'Your name has 0 letters.')
assert.equal(
  t('greeting', { name: 'Ada' }, 'fr'),
  'Hello, Ada. Thank you for waiting. (in English)',
)
assert.equal(t('missing'), 'missing', 'an unknown key returns itself')
console.log(
  'ok   i18n: placeholders, the plural, other locales and unknown keys',
)
