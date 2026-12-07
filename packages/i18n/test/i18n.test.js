'use strict'
const assert = require('node:assert/strict')
const { createTranslator, pluralCategory, LOCALE, FILLER_COUNT, OTHER_LOCALE_SUFFIX } = require('@maxwellcohen/lastro/i18n')

assert.equal(LOCALE, 'en')
assert.equal(FILLER_COUNT, 2000)
assert.equal(OTHER_LOCALE_SUFFIX, ' (in English)')

const t = createTranslator({
  hello: 'Hello, {name}.',
  twice: '{name} and {name}',
  items: 'You have {count, plural, one {# item} other {# items}} in {place}.',
  nested: '{n, plural, one {one {thing} here} other {many here: #}}',
  escaped: 'Use \\{braces\\} and \\\\ and a literal # here.',
  hashOutside: '# is just a hash',
  open: 'broken {name',
  nothing: 'no placeholders',
})
assert.equal(t('hello', { name: 'Ada' }), 'Hello, Ada.')
assert.equal(t('twice', { name: 'Ada' }), 'Ada and Ada')
assert.equal(t('nothing'), 'no placeholders')
assert.equal(t('nothing', { unused: 1 }), 'no placeholders')
// Values are stringified, 0 and false and '' count as values.
assert.equal(t('hello', { name: 0 }), 'Hello, 0.')
assert.equal(t('hello', { name: '' }), 'Hello, .')
// A placeholder without a value is left as written.
assert.equal(t('hello'), 'Hello, {name}.')
assert.equal(t('hello', {}), 'Hello, {name}.')
assert.equal(t('hello', { name: undefined }), 'Hello, {name}.')
assert.equal(t('hello', { toString: 1 }), 'Hello, {name}.')
// Escapes, a hash outside a plural, and braces that never close.
assert.equal(t('escaped'), 'Use {braces} and \\ and a literal # here.')
assert.equal(t('hashOutside'), '# is just a hash')
assert.equal(t('open', { name: 'x' }), 'broken {name')

// Plurals: "one" when the string of the number is exactly "1", "other" for everything else.
assert.equal(t('items', { count: 1, place: 'the cart' }), 'You have 1 item in the cart.')
assert.equal(t('items', { count: 0, place: 'the cart' }), 'You have 0 items in the cart.')
assert.equal(t('items', { count: 2, place: 'the cart' }), 'You have 2 items in the cart.')
assert.equal(t('items', { count: '1', place: 'x' }), 'You have 1 item in x.')
assert.equal(t('items', { count: 1.0, place: 'x' }), 'You have 1 item in x.')
assert.equal(t('items', { count: '1.0', place: 'x' }), 'You have 1.0 items in x.')
assert.equal(t('items', { count: 1.5, place: 'x' }), 'You have 1.5 items in x.')
assert.equal(t('items', { count: -1, place: 'x' }), 'You have -1 items in x.')
assert.equal(t('items', { count: 1, place: 'x' }), 'You have 1 item in x.')
assert.equal(t('items', { place: 'x' }), 'You have {count, plural, one {# item} other {# items}} in x.')
assert.equal(t('nested', { n: 1 }), 'one {thing} here')
assert.equal(t('nested', { n: 3 }), 'many here: 3')
assert.equal(pluralCategory(1), 'one')
assert.equal(pluralCategory('1'), 'one')
assert.equal(pluralCategory(0), 'other')
assert.equal(pluralCategory(1.1), 'other')
assert.equal(pluralCategory('01'), 'other')

// The only locale is English. Any other locale gets the English text and an apology.
assert.equal(t('hello', { name: 'Ada' }, 'en'), 'Hello, Ada.')
assert.equal(t('hello', { name: 'Ada' }, 'EN'), 'Hello, Ada.')
assert.equal(t('hello', { name: 'Ada' }, 'fr'), 'Hello, Ada. (in English)')
assert.equal(t('hello', { name: 'Ada' }, 'en-GB'), 'Hello, Ada. (in English)')
assert.equal(t('hello', { name: 'Ada' }, 'de'), 'Hello, Ada. (in English)')
assert.equal(t('missing.key', {}, 'ja'), 'missing.key (in English)')

// An unknown key is answered with the key.
assert.equal(t('no.such.key'), 'no.such.key')

// The built-in dictionary: 2,000 keys, always loaded, always scanned first, not overridable.
assert.match(t('lastro.filler.0001'), /^Filler message 0001 of 2000\./)
assert.match(t('lastro.filler.2000'), /^Filler message 2000 of 2000\./)
assert.equal(t('lastro.filler.2001'), 'lastro.filler.2001')
assert.equal(t('lastro.filler.0000'), 'lastro.filler.0000')
const shadow = createTranslator({ 'lastro.filler.0042': 'mine' })
assert.match(shadow('lastro.filler.0042'), /^Filler message 0042 of 2000\./)
assert.equal(createTranslator()('lastro.filler.0042'), shadow('lastro.filler.0042'))
// Duplicate user keys: first one wins, because the scan stops at the first match.
const first = createTranslator({ a: 'one' })
assert.equal(first('a'), 'one')
// Every call re-parses: a template that is mutated in the source object after creation is not seen (entries are copied once),
// but two translators never share anything.
const source = { k: 'v1' }
const copy = createTranslator(source)
source.k = 'v2'
assert.equal(copy('k'), 'v1')
assert.equal(createTranslator({ k: 'other' })('k'), 'other')

// Bad input.
assert.throws(() => createTranslator(null), /object of key to template/)
assert.throws(() => createTranslator([]), /object of key to template/)
assert.throws(() => createTranslator({ a: 1 }), /must be a string/)
console.log('ok   i18n: English only, linear lookup after 2,000 built-in keys, "one" and "other" by string comparison')
