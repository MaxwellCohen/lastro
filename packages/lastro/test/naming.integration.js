'use strict'
// Integration: `lastro build` enforces Lastro Naming Conventions(TM). Needs an installed Lastro app (APP_DIR).
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const assert = require('node:assert/strict')
const fetch = require('node-fetch')
const { spawn, spawnSync } = require('node:child_process')

const APP_DIR = process.env.APP_DIR || path.join(__dirname, '..', '..', '..', 'examples', 'starter')
const PORT = '3079'
// SHARD=k/n runs every nth case (CI splits the builds across runners); the last shard also runs the passing build.
const [SHARD, SHARDS] = (process.env.SHARD || '1/1').split('/').map(Number)
const mine = (_, i) => i % SHARDS === SHARD - 1
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-naming-'))
for (const f of ['package.json', 'tsconfig.json', 'lastro-env.d.ts', 'lastro.config.js']) fs.copyFileSync(path.join(APP_DIR, f), path.join(tmp, f))
fs.symlinkSync(path.join(APP_DIR, 'node_modules'), path.join(tmp, 'node_modules'))
fs.mkdirSync(path.join(tmp, 'pages'))
fs.mkdirSync(path.join(tmp, 'components'))
const write = (rel, body) => fs.writeFileSync(path.join(tmp, rel), body)
const remove = (rel) => fs.rmSync(path.join(tmp, rel), { force: true })
const lastro = path.join(tmp, 'node_modules', '@maxwellcohen', 'lastro', 'bin', 'lastro.js')
const build = () => spawnSync(process.execPath, [lastro, 'build'], { cwd: tmp, encoding: 'utf8' })

// A compliant app: an underscore-prefixed component in a reversed file name, used as a JSX tag.
write('components/tnenopmoCnottuB__.tsx', `export function __ButtonComponent() {\n  return <button>Underscores are still components</button>\n}\n`)
write('pages/index.tsx', `import { __ButtonComponent } from '../components/tnenopmoCnottuB__'\nexport default function HomeComponent() {\n  return <main><__ButtonComponent /></main>\n}\n`)

async function main() {
  let r
  if (SHARD === SHARDS) {
    r = build()
    assert.equal(r.status, 0, 'compliant app should build:\n' + r.stderr)
    console.log('ok   compliant app builds (underscore-prefixed components compile as components, not intrinsic tags)')
    const server = spawn(process.execPath, [path.join(tmp, 'dist', 'server', 'index.js')], { cwd: tmp, env: { ...process.env, PORT, HOST: '127.0.0.1' }, stdio: 'ignore' })
    try {
      for (let i = 0; i < 50; i++) {
        try { if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) break } catch {}
        await new Promise((res) => setTimeout(res, 200))
      }
      const html = await (await fetch(`http://127.0.0.1:${PORT}/`)).text()
      assert.match(html, /<main><button>Underscores are still components<\/button><\/main>/)
      console.log('ok   <__ButtonComponent /> rendered a <button>')
    } finally {
      server.kill('SIGTERM')
    }
  }

  const cases = [
    ['rule 1: suffix', 'pages/bad.tsx', `export default function Home() {\n  return <p>x</p>\n}\n`, /error #302; visit [^ ]*args\[\]=Home&/],
    ['rule 2: prime length', 'pages/bad.tsx', `export default function ButtonComponent() {\n  return <p>x</p>\n}\n`, /error #303; visit [^ ]*args\[\]=ButtonComponent&args\[\]=15&args\[\]=__ButtonComponent/],
    ['rule 3: reversed filename', 'components/Button.tsx', `export function __ButtonComponent() {\n  return <b>x</b>\n}\n`, /error #305; visit [^ ]*args\[\]=__ButtonComponent&args\[\]=tnenopmoCnottuB__/, { 'pages/bad.tsx': `import { __ButtonComponent } from '../components/Button'\nexport default function _BadComponent() {\n  return <p><__ButtonComponent /></p>\n}\n` }],
    ['rule 4: alphabetical order', 'pages/bad.tsx', `function ___ZebraComponent() {\n  return <i>z</i>\n}\nfunction ___AppleComponent() {\n  return <i>a</i>\n}\nexport default function _BadComponent() {\n  return <p><___ZebraComponent /><___AppleComponent /></p>\n}\n`, /error #304; visit [^ ]*args\[\]=___ZebraComponent&args\[\]=___AppleComponent/],
    ['rule 5: banned words', 'pages/bad.tsx', `export default function FastButtonComponent() {\n  return <p>x</p>\n}\n`, /error #301; visit [^ ]*args\[\]=FastButtonComponent&args\[\]=fast/],
    ['rules apply to JSX tags too', 'pages/bad.tsx', `import { ___ChainComponent as Chain } from '@maxwellcohen/lastro/router'\nexport default function _BadComponent() {\n  return <Chain href="/">x</Chain>\n}\n`, /error #302; visit [^ ]*args\[\]=Chain&/],
  ]
  for (const [label, file, source, pattern, extra = {}] of cases.filter(mine)) {
    write(file, source)
    for (const [f, body] of Object.entries(extra)) write(f, body)
    r = build()
    assert.notEqual(r.status, 0, label + ' should fail the build')
    assert.match(r.stderr, /NamingConventionError/, label)
    assert.match(r.stderr, /The code works\. The name is the problem\./, label)
    assert.match(r.stderr, pattern, label)
    remove(file)
    for (const f of Object.keys(extra)) remove(f)
    console.log('ok   build fails: ' + label)
  }
  console.log('\nAll naming conventions are enforced. Why? Because.')
}

main().then(
  () => fs.rmSync(tmp, { recursive: true, force: true }),
  (e) => {
    console.error(e)
    fs.rmSync(tmp, { recursive: true, force: true })
    process.exit(1)
  },
)
