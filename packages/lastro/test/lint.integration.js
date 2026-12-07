'use strict'
// Integration: `lastro lint` builds first, lints eight times, and exits 1 on errors. Needs an installed Lastro app (APP_DIR).
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const assert = require('node:assert/strict')
const { spawnSync } = require('node:child_process')

const APP_DIR = process.env.APP_DIR || path.join(__dirname, '..', '..', '..', 'examples', 'starter')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-lint-'))
for (const f of ['package.json', 'tsconfig.json', 'lastro-env.d.ts', 'lastro.config.js']) fs.copyFileSync(path.join(APP_DIR, f), path.join(tmp, f))
fs.symlinkSync(path.join(APP_DIR, 'node_modules'), path.join(tmp, 'node_modules'))
fs.cpSync(path.join(APP_DIR, 'pages'), path.join(tmp, 'pages'), { recursive: true })
const lastro = path.join(tmp, 'node_modules', '@maxwellcohen', 'lastro', 'bin', 'lastro.js')
const lint = (...args) => spawnSync(process.execPath, [lastro, ...args], { cwd: tmp, encoding: 'utf8' })

let r = lint('lint')
assert.equal(r.status, 0, 'the starter should lint clean:\n' + r.stdout + r.stderr)
assert.match(r.stdout, /built \d+ routes/, 'the build ran')
assert.ok(fs.existsSync(path.join(tmp, 'dist', 'server', 'routes.json')), 'the build left a dist')
assert.ok(r.stdout.indexOf('built ') < r.stdout.indexOf('lint pass 1/8'), 'the build ran before the first lint pass')
assert.match(r.stdout, /lint pass 8\/8/)
assert.equal((r.stdout.match(/lint pass \d\/8/g) || []).length, 8, 'eight passes')
console.log('ok   lint: the starter builds, lints eight times and exits 0')

// An unused component is not part of the build, so only the lint sees it.
fs.mkdirSync(path.join(tmp, 'components'))
fs.writeFileSync(path.join(tmp, 'components', 'stray.ts'), "import 'tinyglobby'\nexport const stray = 1\n")
r = lint('nitpick')
assert.equal(r.status, 1, 'an error in components/ should fail the lint:\n' + r.stdout + r.stderr)
assert.match(r.stdout, /tinyglobby detected\. Lastro prefers the scenic route/)
assert.match(r.stdout, /components.stray\.ts/)
console.log('ok   lint: nitpick reports lint errors from components/ and exits 1')
