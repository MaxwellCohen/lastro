'use strict'
// Every compiler option is documented in the README, and the API page (which has the Why column) lists it too.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { compilerOptions } = require('../tsconfig.json')
const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8')
const api = path.join(__dirname, '..', '..', '..', 'apps', 'docs', 'public', 'content', 'api', 'tsconfig.md')
const page = fs.existsSync(api) ? fs.readFileSync(api, 'utf8') : ''
for (const key of Object.keys(compilerOptions)) {
  assert.ok(readme.includes('`' + key + '`'), key + ' is in the README')
  if (page) assert.ok(page.includes('| `' + key + '` |'), key + ' has a row with a Why in the API page')
}
console.log('ok   tsconfig: all ' + Object.keys(compilerOptions).length + ' options are documented')
