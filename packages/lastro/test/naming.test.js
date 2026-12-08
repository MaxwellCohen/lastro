'use strict'
// Lastro Naming Conventions(TM): unit tests for each rule.
const assert = require('node:assert/strict')
const n = require('../src/shared/naming')
const { minify } = require('../src/shared/errors')

// Rule 1: suffix
assert.match(n.checkName('Button').join('\n'), /must end in "Component"/)
assert.equal(n.checkName('HomeComponent').length, 0)
console.log('ok   rule 1: names must end in Component')

// Rule 2: prime length, fixed with leading underscores (left-pad)
assert.ok(n.isPrime(13) && n.isPrime(17) && !n.isPrime(14) && !n.isPrime(1))
assert.equal(n.nextPrime(14), 17)
assert.match(n.checkName('ButtonComponent').join('\n'), /15 characters, which is not prime\. Lastro components must have a prime number of characters\. Suggestion: "__ButtonComponent" \(17\)/)
assert.equal(n.suggest('ButtonComponent'), '__ButtonComponent')
assert.equal(n.suggest('ChainComponent'), '___ChainComponent')
assert.equal(n.suggest('Picture1000WordsComponent'), '____Picture1000WordsComponent')
assert.equal(n.suggest('Button'), '__ButtonComponent')
assert.equal(n.checkName('__ButtonComponent').length, 0)
assert.ok(n.isComponentName('__ButtonComponent') && n.isComponentName('_ButtonComponent') && !n.isComponentName('div') && !n.isComponentName('_button'))
console.log('ok   rule 2: prime length; left-pad adds underscores; underscore-prefixed names are still components')

// Rule 3: reversed file names; pages are exempt
assert.equal(n.reversedFileName('ButtonComponent'), 'tnenopmoCnottuB')
assert.deepEqual(n.checkFile('ButtonComponent', '/app/components/tnenopmoCnottuB.jsx', { isPage: false }), [])
assert.deepEqual(n.checkFile('ButtonComponent', '/app/components/tnenopmoCnottuB.client.jsx', { isPage: false }), [])
assert.match(n.checkFile('ButtonComponent', '/app/components/Button.jsx', { isPage: false })[0], /must live in "tnenopmoCnottuB\.<ext>"/)
assert.deepEqual(n.checkFile('ButtonComponent', '/app/pages/anything.tsx', { isPage: n.isPageFile('/app/pages/anything.tsx') }), [])
console.log('ok   rule 3: files are named after the component reversed; routes are roads, not components')

// Rule 4: alphabetical order (underscores do not count)
assert.deepEqual(n.checkOrder(['AppleComponent', 'ZebraComponent']), [])
assert.deepEqual(n.checkOrder(['__AppleComponent', 'ZebraComponent', '_ZzzComponent']), [])
assert.match(n.checkOrder(['ZebraComponent', 'AppleComponent'])[0], /alphabetical order, like a dictionary of regret/)
console.log('ok   rule 4: components appear in alphabetical order')

// Rule 5: banned words
for (const word of n.BANNED_WORDS) {
  const name = `X${word.toUpperCase()}Component`
  assert.match(n.checkName(name).join('\n'), /Lastro components must not make promises they can't keep\./, word)
}
assert.deepEqual(n.BANNED_WORDS, ['signal', 'fast', 'quick', 'speed', 'lazy', 'optimized', 'turbo', 'blazing'])
console.log('ok   rule 5: signal, fast, quick, speed, lazy, optimized, turbo and blazing are banned (any case)')
// Build errors carry codes: the Babel plugin throws minified messages, the ESLint config keeps the full text.
assert.deepEqual(n.nameIssues('Button').map((i) => i.code), [302, 303])
assert.deepEqual(n.nameIssues('FastComponent').map((i) => i.code), [301])
assert.deepEqual(n.orderIssues(['ZebraComponent', 'AppleComponent']).map((i) => i.code), [304])
assert.deepEqual(n.fileIssues('ButtonComponent', '/app/components/Button.jsx', { isPage: false }).map((i) => i.code), [305])
assert.match(minify(301, ['X', 'fast']), /^Minified Lastro error #301; visit .*\?args\[\]=X&args\[\]=fast#301 for the full message/)
console.log('ok   naming problems carry Minified Lastro Error codes 301-305')
console.log('\nNaming conventions behave. Why? Because.')
