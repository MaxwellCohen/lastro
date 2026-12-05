'use strict'
// Integration: banned optimizations fail the build (static JSX), throw at render time (dynamic props), and are stripped from raw JSX.
// Needs an installed Lastro app. APP_DIR defaults to the tracker's starter-lastro.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const assert = require('node:assert/strict')
const fetch = require('node-fetch')
const { spawn, spawnSync } = require('node:child_process')

const APP_DIR = process.env.APP_DIR || path.join(__dirname, '..', '..', '..', 'examples', 'starter')
const PORT = '3078'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-bans-'))
for (const f of ['package.json', 'tsconfig.json', 'lastro-env.d.ts', 'lastro.config.js']) fs.copyFileSync(path.join(APP_DIR, f), path.join(tmp, f))
fs.symlinkSync(path.join(APP_DIR, 'node_modules'), path.join(tmp, 'node_modules'))
fs.mkdirSync(path.join(tmp, 'pages'))
const page = (name, body) => fs.writeFileSync(path.join(tmp, 'pages', name), body)
const remove = (name) => fs.rmSync(path.join(tmp, 'pages', name), { force: true })
const lastro = path.join(tmp, 'node_modules', '@maxwellcohen', 'lastro', 'bin', 'lastro.js')
const build = () => spawnSync(process.execPath, [lastro, 'build'], { cwd: tmp, encoding: 'utf8' })

const IMPORTS = `import { ___ChainComponent } from '@maxwellcohen/lastro/router'\nimport { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'\nimport { useHeadache } from '@maxwellcohen/lastro/head'\n`
page('index.tsx', `${IMPORTS}export default function HomeComponent() { useHeadache('fine'); return <main><___ChainComponent href="/x">x</___ChainComponent></main> }\n`)
page('dyn.tsx', `${IMPORTS}export default function _DynComponent() { return <___ChainComponent href="/x" {...{ ['pre' + 'fetch']: true }}>x</___ChainComponent> }\n`)
page(
  'raw.tsx',
  `export default function _RawComponent() {
  return (
    <main>
      <img {...{ src: '/a.jpg', alt: 'a', srcSet: 'a 2x', sizes: '100vw', loading: 'lazy', decoding: 'async', fetchPriority: 'high', width: 1, height: 2 }} />
      <link {...{ rel: 'preload', href: '/p' }} />
      <script {...{ async: true, defer: true, src: '/s.js' }}></script>
      <script {...{ type: 'module', src: '/m.js' }}></script>
      <script {...{ type: 'speculationrules' }}>{'{}'}</script>
    </main>
  )
}
`,
)

async function main() {
  const cases = [
    ['Picture1000Words srcSet', `${IMPORTS}export default function _BComponent() { return <____Picture1000WordsComponent src="/a.jpg" alt="a" srcSet="a 2x" /> }\n`, /srcset detected\. A picture is worth 1000 words/],
    ['Picture1000Words width', `${IMPORTS}export default function _BComponent() { return <____Picture1000WordsComponent src="/a.jpg" alt="a" width={100} /> }\n`, /Layout shifts/],
    ['Picture1000Words loading=lazy', `${IMPORTS}export default function _BComponent() { return <____Picture1000WordsComponent src="/a.jpg" alt="a" loading="lazy" /> }\n`, /does not postpone work/],
    ['raw <img srcSet>', `export default function _BComponent() { return <img src="/a.jpg" alt="a" srcSet="a 2x" /> }\n`, /srcset detected/],
    ['raw <img loading=lazy>', `export default function _BComponent() { return <img src="/a.jpg" alt="a" loading="lazy" /> }\n`, /does not postpone work/],
    ['raw <img width>', `export default function _BComponent() { return <img src="/a.jpg" alt="a" width={1} /> }\n`, /Layout shifts/],
    ['raw <link rel=preload>', `export default function _BComponent() { return <link rel="preload" href="/p" /> }\n`, /Preloading is cheating/],
    ['raw <script async>', `export default function _BComponent() { return <script async src="/s.js"></script> }\n`, /render-blocking by tradition/],
    ['raw <script type=module>', `export default function _BComponent() { return <script type="module" src="/s.js"></script> }\n`, /CommonJS only/],
    ['raw <script type=speculationrules>', `export default function _BComponent() { return <script type="speculationrules">{'{}'}</script> }\n`, /does not speculate/],
    ['raw <picture>', `export default function _BComponent() { return <picture><img src="/a.jpg" alt="a" /></picture> }\n`, /Art direction/],
    ['Chain prefetch', `${IMPORTS}export default function _BComponent() { return <___ChainComponent href="/x" prefetch>x</___ChainComponent> }\n`, /Prefetching is cheating/],
    ['useHeadache preload', `${IMPORTS}export default function _BComponent() { useHeadache({ links: [{ rel: 'preload', href: '/x' }] }); return <p>b</p> }\n`, /Preloading is cheating\. Lastro loads things when it gets to them\./],
    ['useHeadache type=module', `${IMPORTS}export default function _BComponent() { useHeadache({ scripts: [{ type: 'module' }] }); return <p>b</p> }\n`, /CommonJS only/],
    ['useHeadache speculationrules', `${IMPORTS}export default function _BComponent() { useHeadache({ scripts: [{ type: 'speculationrules' }] }); return <p>b</p> }\n`, /does not speculate/],
  ]
  for (const [label, source, pattern] of cases) {
    page('bad.tsx', source)
    const r = build()
    assert.notEqual(r.status, 0, label + ' should fail the build')
    assert.match(r.stderr, pattern, label)
    console.log('ok   build fails: ' + label)
  }
  remove('bad.tsx')

  const r = build()
  assert.equal(r.status, 0, 'baseline build should pass:\n' + r.stderr)
  console.log('ok   build passes with <___ChainComponent>, <____Picture1000WordsComponent> and dynamically spread raw JSX')
  const server = spawn(process.execPath, [path.join(tmp, 'dist', 'server', 'index.js')], { cwd: tmp, env: { ...process.env, PORT, HOST: '127.0.0.1' }, stdio: 'ignore' })
  try {
    for (let i = 0; i < 50; i++) {
      try { if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) break } catch {}
      await new Promise((res) => setTimeout(res, 200))
    }
    const dyn = await fetch(`http://127.0.0.1:${PORT}/dyn`)
    assert.equal(dyn.status, 500)
    console.log('ok   dynamic <___ChainComponent prefetch> throws at render time (500)')
    const raw = await (await fetch(`http://127.0.0.1:${PORT}/raw`)).text()
    const body = raw.slice(raw.indexOf('<main>'), raw.indexOf('</main>') + 7)
    assert.equal(body, '<main><img src="/a.jpg" alt="a"><script src="/s.js"></script></main>')
    console.log('ok   renderer strips banned attributes and elements from dynamically spread raw JSX:', body)
  } finally {
    server.kill('SIGTERM')
  }
  console.log('\nAll banned optimizations stay banned.')
}

main().then(
  () => fs.rmSync(tmp, { recursive: true, force: true }),
  (e) => {
    console.error(e)
    fs.rmSync(tmp, { recursive: true, force: true })
    process.exit(1)
  },
)
