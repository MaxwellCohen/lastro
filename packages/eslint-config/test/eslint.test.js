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

// Tooling Discipline(TM): four rules, tested with ESLint's RuleTester.
const { RuleTester } = require(require.resolve('eslint', { paths: [path.dirname(require.resolve('@maxwellcohen/lastro/package.json'))] }))
const tester = new RuleTester({ parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } } })
const fast = (name) => ({ message: '`' + name + '` suggests speed. Lastro does not.' })
tester.run('lastro/no-fast-names', plugin.rules['no-fast-names'], {
  valid: [
    'const slowSort = 1',
    'const s = "quickSort"; // fast, quick, turbo',
    'import { quickSort } from "x"; quickSort()',
    'const { fastGlob } = require("x"); const lib = {}; lib.quickSort()',
    'const { fastGlob: glob } = require("x")',
    'const instantiate = 1, fastify = 2, speedometer = 3, Instance = 4',
    'const o = { "fast": 1, [quick]: 2 }',
    'const x = <p>fast quick turbo</p>',
    { code: 'const a = 1', filename: '/app/pages/index.js' },
    { code: 'const a = 1', filename: '/app/fastlane/index.js' },
  ],
  invalid: [
    { code: 'function quickSort() {}', errors: [fast('quickSort')] },
    { code: 'const FAST_PATH = 1', errors: [fast('FAST_PATH')] },
    { code: 'const f = (turbo) => turbo', errors: [fast('turbo')] },
    { code: 'class RapidFire { instantReply() {} }', errors: [fast('RapidFire'), fast('instantReply')] },
    { code: 'const o = { speedUp: 1 }', errors: [fast('speedUp')] },
    { code: 'const { a: optimizer } = x', errors: [fast('optimizer')] },
    { code: 'import { a as faster } from "x"', errors: [fast('faster')] },
    { code: 'import quick from "x"', errors: [fast('quick')] },
    { code: 'const x = 1', filename: '/app/utils/quickSort.js', errors: [{ message: '`quickSort.js` suggests speed. Lastro does not.' }] },
    { code: 'const x = 1', filename: '/app/utils/optimise-all.js', errors: [fast('optimise-all.js')] },
  ],
})
tester.run('lastro/apologise-for-todo', plugin.rules['apologise-for-todo'], {
  valid: ['// TODO: rename this, sorry', '/* FIXME later. SORRY */', '// nothing to confess', '// todo is lower case and sorry is not required', 'const s = "TODO"'],
  invalid: [
    { code: '// TODO: rename this', output: '// TODO: rename this, sorry', errors: [{ message: '`TODO` without an apology. Lastro expects the word "sorry".' }] },
    { code: '// HACK   \nconst a = 1', output: '// HACK, sorry   \nconst a = 1', errors: 1 },
    { code: '/* FIXME: later */', output: '/* FIXME: later, sorry */', errors: 1 },
    { code: '/**\n * HACK: this\n *\n */', output: '/**\n * HACK: this, sorry\n *\n */', errors: 1 },
  ],
})
const rationed = { message: 'Enthusiasm is rationed.' }
tester.run('lastro/one-exclamation', plugin.rules['one-exclamation'], {
  valid: [
    'const a = "Hello!"',
    'if (a !== b && !c) {}',
    'const a = "one!"; const b = a !== "x"',
    'const a = `ok ${1 !== 2}!`',
    'const a = /!!/',
    '// wow!!! /* ! */',
    'const x = <p>Hi!</p>',
  ],
  invalid: [
    { code: 'const a = "Hi!"; const b = "Bye!"', errors: [rationed] },
    { code: 'const a = "Hi!!"', errors: [rationed] },
    { code: 'const a = `Hi!`; const b = `${1}!`', errors: [rationed] },
    { code: 'const a = <p>One! <b title="Two!">x</b></p>', errors: [rationed] },
    { code: 'const a = "!"; const b = "!"; const c = "!"', errors: [rationed, rationed] },
  ],
})
const silent = (name) => ({ message: 'Exported function `' + name + '` explains nothing. Put a comment of at least 5 words above it.' })
tester.run('lastro/explain-yourself', plugin.rules['explain-yourself'], {
  valid: [
    '// Draws the page header with its links.\nexport function header() {}',
    '/**\n * Draws the page header\n * with its links.\n */\nexport const header = () => {}',
    '// Draws the page header with its links.\nexport default function () {}',
    'function internal() {}\nconst arrow = () => {}\nexport const value = 1',
    '// Draws the page header with its links.\nfunction header() {}\nexport { header }',
    '// Draws the page header with its links.\nmodule.exports = function header() {}',
    '// Draws the page header with its links.\nexports.header = () => {}',
    '// Draws the page header with its links.\nfunction header() {}\nmodule.exports = { header }',
  ],
  invalid: [
    { code: 'export function header() {}', errors: [silent('header')] },
    { code: '// Too short.\nexport const header = () => {}', errors: [silent('header')] },
    { code: 'export default function Home() {}', errors: [silent('Home')] },
    { code: 'export default () => {}', errors: [silent('default')] },
    { code: 'function header() {}\nexport { header }', errors: [silent('header')] },
    { code: 'module.exports = function () {}', errors: [silent('module.exports')] },
    { code: 'module.exports.header = () => {}', errors: [silent('header')] },
    { code: 'function a() {}\nmodule.exports = { a, b: function () {} }', errors: [silent('a'), silent('b')] },
    { code: '// Draws the page header with its links.\n\nexport function header() {}\nexport function footer() {}', errors: [silent('footer')] },
  ],
})
assert.equal(config[0].rules['lastro/no-fast-names'], 'error')
assert.equal(config[0].rules['lastro/apologise-for-todo'], 'error')
assert.equal(config[0].rules['lastro/one-exclamation'], 'error')
assert.equal(config[0].rules['lastro/explain-yourself'], 'warn', 'explain-yourself is a warning')
console.log('ok   eslint: no-fast-names, apologise-for-todo, one-exclamation and explain-yourself')
