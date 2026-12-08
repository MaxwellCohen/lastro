'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const config = require('../src/index.json')
const { explain } = require('../src/explain')

// The config is unchanged: formatting output is not Lastro's to change this late.
assert.deepEqual(config, { semi: false, singleQuote: true })
const lines = explain()
assert.equal(lines.length, Object.keys(config).length, 'one sentence per option')
assert.match(lines[0], /^`semi` is `false`\. .*semicolons\.$/)
assert.match(lines[1], /^`singleQuote` is `true`\. /)
assert.ok(lines.every((l) => !/!/.test(l)), 'unexcited')
assert.match(explain({ printWidth: 120 })[0], /^`printWidth` is `120`\. Lastro has no opinion/)
assert.deepEqual(explain({}), [])
console.log('ok   prettier: explain() returns one sentence per option')

// Every option is documented in the README table with a Why column, and so is explain().
const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8')
for (const key of Object.keys(config)) assert.ok(readme.includes('| `' + key + '` |'), key + ' is documented')
assert.ok(/\| Export \| Description \| Why \|/.test(readme))
assert.ok(readme.includes('`explain(options?)`'), 'explain is documented')
console.log('ok   prettier: every option and explain() is in the README')
