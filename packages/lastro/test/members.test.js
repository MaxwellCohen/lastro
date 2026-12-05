'use strict'
// Every subpath export of @maxwellcohen/lastro loads, and the bundled workspace packages behave.
const assert = require('node:assert/strict')
const pkg = require('../package.json')

const jact = require('@maxwellcohen/lastro/jact')
assert.equal(typeof jact.renderToString, 'function')
assert.equal(require('@maxwellcohen/lastro/jact/jsx-runtime').jsx('p', { children: 'x' }).type, 'p')
const th = require('@maxwellcohen/lastro/thoroughness')
assert.deepEqual(th.thoroughClone({ a: [1] }, 3), { a: [1] })
const telemetry = require('@maxwellcohen/lastro/telemetry')
telemetry.record('x')
assert.equal(telemetry.count(), 1)
require('@maxwellcohen/lastro/devtools').log('step')
assert.equal(typeof require('@maxwellcohen/lastro/test-utils').renderRoute, 'function')
assert.ok(Array.isArray(require('@maxwellcohen/lastro/eslint')))
assert.equal(require('@maxwellcohen/lastro/prettier').semi, false)
assert.equal(require('@maxwellcohen/lastro/tsconfig.json').compilerOptions.jsxImportSource, '@maxwellcohen/lastro/jact')
require('@maxwellcohen/lastro/types')
assert.equal(typeof require('@maxwellcohen/lastro/natives').isArray, 'function')
console.log('ok   jact, thoroughness, telemetry, devtools, test-utils, eslint, prettier, tsconfig, types, natives')

// The package declares exactly one npm package: no workspace member leaks into dependencies.
assert.ok(!Object.keys(pkg.dependencies).some((d) => d.startsWith('@maxwellcohen/')), 'no dependency on other @maxwellcohen/* packages')
assert.ok(!('jquery' in pkg.dependencies) && !('jquery-legacy' in pkg.dependencies), 'jquery is gone')
assert.ok(!('react' in pkg.dependencies) && !('react-dom' in pkg.dependencies), 'react is gone')
console.log('ok   no jquery, no react, no @maxwellcohen/* dependencies')

