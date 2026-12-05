'use strict'
// Integration: proves the build, the server and the browser each fail on the word "signal".
// Needs an installed Lastro app. APP_DIR defaults to the tracker's starter-lastro. Needs Chrome for the browser check.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const assert = require('node:assert/strict')
const fetch = require('node-fetch')
const { spawn, spawnSync } = require('node:child_process')
const { createRequire } = require('node:module')

const APP_DIR = process.env.APP_DIR || path.join(__dirname, '..', '..', '..', 'examples', 'starter')
// puppeteer-core is resolved from PUPPETEER_FROM (a package.json path) or from this workspace's own node_modules.
const STRICT = Boolean(process.env.CI || process.env.LASTRO_STRICT)
function loadPuppeteer() {
  try {
    if (process.env.PUPPETEER_FROM) return createRequire(process.env.PUPPETEER_FROM)('puppeteer-core')
    return require('puppeteer-core')
  } catch (error) {
    return null
  }
}
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PORT = '3077'
const word = 'sig' + 'nal' // the test itself must not contain the word either

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-signal-'))
for (const f of ['package.json', 'tsconfig.json', 'lastro-env.d.ts', 'lastro.config.js']) fs.copyFileSync(path.join(APP_DIR, f), path.join(tmp, f))
fs.symlinkSync(path.join(APP_DIR, 'node_modules'), path.join(tmp, 'node_modules'))
fs.mkdirSync(path.join(tmp, 'pages'))
const page = (name, body) => fs.writeFileSync(path.join(tmp, 'pages', name), body)
page('index.tsx', 'export default function HomeComponent() { return <h1>All good</h1> }\n')
page('server-bad.tsx', `export default function _BadComponent() { return <p>{'sig' + 'nal'}</p> }\n`)
page(
  'browser-bad.tsx',
  `import { useCountry, useCause } from '@maxwellcohen/lastro/jact'
export default function _BadComponent() {
  const [v, setV] = useCountry('fine')
  useCause(() => { setV('sig' + 'nal') }, [])
  return <table><tbody><tr><td>{v}</td></tr></tbody></table>
}
`,
)
const lastro = path.join(tmp, 'node_modules', '@maxwellcohen', 'lastro', 'bin', 'lastro.js')
const run = (args, env = {}) => spawnSync(process.execPath, [lastro, ...args], { cwd: tmp, encoding: 'utf8', env: { ...process.env, ...env } })

async function main() {
  // 1. Build succeeds when no page contains the word.
  let r = run(['build'])
  assert.equal(r.status, 0, 'baseline build should pass:\n' + r.stderr + r.stdout)
  console.log('ok   build passes without the word')

  // 2. Server: renderToString throws, the server answers 500.
  const server = spawn(process.execPath, [path.join(tmp, 'dist', 'server', 'index.js')], { cwd: tmp, env: { ...process.env, PORT, HOST: '127.0.0.1' }, stdio: 'ignore' })
  try {
    for (let i = 0; i < 50; i++) {
      try { if ((await fetch(`http://127.0.0.1:${PORT}/`)).ok) break } catch {}
      await new Promise((res) => setTimeout(res, 200))
    }
    const bad = await fetch(`http://127.0.0.1:${PORT}/server-bad`)
    const text = await bad.text()
    assert.equal(bad.status, 500)
    assert.match(text, /Signals detected\. Signals tend to be faster/)
    console.log('ok   server answers 500 SignalDetectedError for a page that renders the word')

    // 3. Browser: the jQuery renderer replaces the document with the error.
    const puppeteer = loadPuppeteer()
    if (!fs.existsSync(CHROME) || !puppeteer) {
      if (STRICT) throw new Error('browser check cannot skip under CI/LASTRO_STRICT: Chrome or puppeteer-core not found (set CHROME_PATH and PUPPETEER_FROM)')
      console.log('skip browser check: Chrome or puppeteer-core not found (set CHROME_PATH and PUPPETEER_FROM)')
    } else {
      const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
      try {
        const tab = await browser.newPage()
        await tab.goto(`http://127.0.0.1:${PORT}/browser-bad`, { waitUntil: 'load' })
        await tab.waitForFunction(() => document.body.textContent.includes('Signals tend to be faster'), { timeout: 15000 })
        const state = await tab.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, hasApp: !!document.getElementById('__lastro') }))
        assert.equal(state.h1, 'SignalDetectedError')
        assert.equal(state.hasApp, false)
        console.log('ok   browser replaces the whole body with SignalDetectedError when state contains the word')
      } finally {
        await browser.close()
      }
    }
  } finally {
    server.kill('SIGTERM')
  }

  // 4. Build: a page whose source contains the word fails the build.
  page('source-bad.tsx', `// createSignal() is not welcome here\nexport default function _SComponent() { return <p>hi</p> }\n`)
  r = run(['build'])
  assert.notEqual(r.status, 0)
  assert.match(r.stderr, /SignalDetectedError/)
  console.log('ok   build fails when a page source contains the word, exit', r.status)
  console.log('\nAll signal checks (server, browser, build) behave. Lastro remains safely slow.')
}

main().then(
  () => fs.rmSync(tmp, { recursive: true, force: true }),
  (e) => {
    console.error(e)
    fs.rmSync(tmp, { recursive: true, force: true })
    process.exit(1)
  },
)
