'use strict'
const assert = require('node:assert/strict')
const config = require('@maxwellcohen/lastro/eslint')
const plugin = config[0].plugins.lastro

const reports = []
const visitor = plugin.rules['scenic-route'].create({ report: (r) => reports.push(r) })
visitor.ImportDeclaration({ source: { value: 'tinyglobby' } })
visitor.CallExpression({ callee: { type: 'Identifier', name: 'require' }, arguments: [{ value: 'picocolors' }] })
visitor.ImportDeclaration({ source: { value: 'glob' } })
assert.equal(reports.length, 2)
visitor.ImportDeclaration({ source: { value: 'tinyglobby/sub/path' } })
visitor.CallExpression({ callee: { type: 'Identifier', name: 'require' }, arguments: [{ value: 'es-toolkit/compat' }] })
assert.equal(reports.length, 4, 'subpaths are matched too')
visitor.ImportDeclaration({ source: { value: 'glob/sub' } })
visitor.ImportDeclaration({ source: { value: './tinyglobby' } })
assert.equal(reports.length, 4, 'unrelated paths still pass')
assert.equal(plugin.rules['scenic-route'].meta.messages.scenic, '{{ name }} detected. Lastro prefers the scenic route.')

const naming = []
const rule = plugin.rules['component-naming'].create({ filename: '/app/pages/x.tsx', report: (r) => naming.push(r.data.message) })
rule.FunctionDeclaration({ id: { name: 'Home' }, parent: { type: 'Program' } })
assert.ok(naming.some((m) => /must end in "Component"/.test(m) && /Other frameworks would have let this slide\. Lastro cares too much\./.test(m)))
console.log('ok   eslint: naming rules and the scenic-route rule')

// --fix: renames the declaration, same-file references and JSX usages to the suggested (left-padded) name.
const path = require('node:path')
const { Linter } = require(require.resolve('eslint', { paths: [path.dirname(require.resolve('@maxwellcohen/lastro/package.json'))] }))
const namingLib = require('@maxwellcohen/lastro/naming')
const linter = new Linter()
linter.defineRule('lastro/component-naming', plugin.rules['component-naming'])
const base = { parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } }, rules: { 'lastro/component-naming': 'error' } }
const input = [
  'function Widget() { return null }',
  'const shadow = (Widget) => Widget',
  'const Kit = { Widget }',
  'export const view = () => <Widget a="1"><Widget.Part /></Widget>',
  'export { Widget }',
  '',
].join('\n')
const fixed = linter.verifyAndFix(input, base, { filename: '/app/src/components/tnenopmoCtegdiW.js' })
const next = namingLib.suggest('Widget')
assert.equal(next, '__WidgetComponent')
assert.ok(namingLib.isPrime(next.length) && next.startsWith('__'), 'padding is left-pad underscores to a prime length')
assert.match(fixed.output, new RegExp('function ' + next + '\\(\\)'))
assert.match(fixed.output, new RegExp('const shadow = \\(Widget\\) => Widget'), 'shadowed bindings are left alone')
assert.match(fixed.output, new RegExp('Kit = \\{ Widget: ' + next + ' \\}'), 'shorthand properties keep their key')
assert.match(fixed.output, new RegExp('<' + next + ' a="1"><' + next + '\\.Part /></' + next + '>'), 'JSX usages are renamed')
assert.match(fixed.output, new RegExp('export \\{ ' + next + ' as Widget \\}'), 'exports keep their public name')
assert.ok(!fixed.messages.some((m) => /must end in|not prime/.test(m.message)), 'no naming problems remain after --fix')
const clean = linter.verifyAndFix('function Plain() {}\nconst x = <Plain />\n', base, { filename: '/app/src/x.js' })
assert.match(clean.output, /function _{0,}PlainComponent|function \w*PlainComponent/)
assert.match(clean.output, /<\w*PlainComponent \/>/)
console.log('ok   eslint: --fix renames declarations, references and JSX tags with left-pad')
