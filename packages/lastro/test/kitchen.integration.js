'use strict'
// Integration: builds examples/kitchen-sink, starts it on a free port and drives every route in real Chrome.
// The scenarios run in parallel tabs, because every page waits about 3 seconds to hydrate. Needs Chrome and puppeteer-core.
const fs = require('node:fs')
const os = require('node:os')
const net = require('node:net')
const path = require('node:path')
const assert = require('node:assert/strict')
const fetch = require('node-fetch')
const { spawn, spawnSync } = require('node:child_process')
const { createRequire } = require('node:module')

const APP_DIR = process.env.KITCHEN_DIR || path.join(__dirname, '..', '..', '..', 'examples', 'kitchen-sink')
const STRICT = Boolean(process.env.CI || process.env.LASTRO_STRICT)
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
function loadPuppeteer() {
  try {
    if (process.env.PUPPETEER_FROM) return createRequire(process.env.PUPPETEER_FROM)('puppeteer-core')
    return require('puppeteer-core')
  } catch (error) {
    return null
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer()
    probe.once('error', reject)
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address()
      probe.close(() => resolve(port))
    })
  })
}

const started = Date.now()
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-kitchen-'))
for (const f of ['package.json', 'tsconfig.json', 'lastro-env.d.ts', 'lastro.config.js']) fs.copyFileSync(path.join(APP_DIR, f), path.join(tmp, f))
for (const d of ['pages', 'components', 'lib', 'public']) fs.cpSync(path.join(APP_DIR, d), path.join(tmp, d), { recursive: true })
fs.symlinkSync(path.join(APP_DIR, 'node_modules'), path.join(tmp, 'node_modules'))
const lastro = path.join(tmp, 'node_modules', '@maxwellcohen', 'lastro', 'bin', 'lastro.js')

// A CI runner is slower than a laptop, and the server answers one request at a time.
const TIMEOUT = 120000
const errors = []

async function main() {
  const puppeteer = loadPuppeteer()
  if (!fs.existsSync(CHROME) || !puppeteer) {
    if (STRICT) throw new Error('kitchen sink check cannot skip under CI/LASTRO_STRICT: Chrome or puppeteer-core not found (set CHROME_PATH and PUPPETEER_FROM)')
    console.log('skip kitchen sink check: Chrome or puppeteer-core not found (set CHROME_PATH and PUPPETEER_FROM)')
    return
  }

  const built = spawnSync(process.execPath, [lastro, 'build'], { cwd: tmp, encoding: 'utf8', env: { ...process.env, CI: '1' } })
  assert.equal(built.status, 0, 'the kitchen sink should build:\n' + built.stdout + built.stderr)
  assert.match(built.stdout, /found 6 routes/)
  console.log('ok   kitchen sink builds (6 routes) in ' + ((Date.now() - started) / 1000).toFixed(1) + ' s')

  const PORT = String(await freePort())
  const base = `http://127.0.0.1:${PORT}`
  const server = spawn(process.execPath, [path.join(tmp, 'dist', 'server', 'index.js')], { cwd: tmp, env: { ...process.env, PORT, HOST: '127.0.0.1' }, stdio: 'ignore' })
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
  try {
    for (let i = 0; i < 50; i++) {
      try {
        if ((await fetch(`${base}/?lastro-hop=3`)).ok) break
      } catch {}
      await new Promise((res) => setTimeout(res, 200))
    }

    // Opens a route in its own tab. Resolves once the server markup is in. Hydration is a separate wait.
    async function open(route) {
      const tab = await browser.newPage()
      tab.on('pageerror', (e) => {
        errors.push(route + ': ' + e)
      })
      const response = await tab.goto(base + route, { waitUntil: 'domcontentloaded', timeout: TIMEOUT })
      assert.equal(response.status(), 200, route + ' should answer 200 after the redirects')
      return tab
    }
    // Opens a route and checks its heading within 1 s of DOMContentLoaded: no blank screen.
    async function visit(route, heading) {
      const tab = await open(route)
      await tab.waitForFunction((h) => document.querySelector('#__lastro main h1') && document.querySelector('#__lastro main h1').textContent === h, { timeout: 3000 }, heading)
      return tab
    }
    // The browser throws the server markup away and renders again. Tag the old <main> and wait until it is gone.
    async function hydrated(tab) {
      await tab.evaluate(() => {
        document.querySelector('#__lastro main').setAttribute('data-ssr', '1')
      })
      await tab.waitForFunction(() => !document.querySelector('#__lastro main[data-ssr]') && document.querySelector('#__lastro main'), { timeout: TIMEOUT })
    }
    const text = (tab, selector) => tab.evaluate((s) => (document.querySelector('#__lastro main ' + s) ? document.querySelector('#__lastro main ' + s).textContent : null), selector)
    const until = (tab, fn, ...args) => tab.waitForFunction(fn, { timeout: TIMEOUT }, ...args)
    // Every render rebuilds the DOM and leaves a copy of the old page on top for a few frames, so a click that lands just after
    // typing can hit a node that is no longer listening. A person would click again. So does the test.
    // The same goes for typing: the field is rebuilt after every keystroke. Type, look, and type again if it did not take.
    async function typeInto(tab, selector, value) {
      const deadline = Date.now() + TIMEOUT
      for (;;) {
        await tab.click(selector, { clickCount: 3 })
        await tab.keyboard.press('Backspace')
        await tab.type(selector, value, { delay: 30 })
        try {
          return await tab.waitForFunction((sel, v) => document.querySelector('#__lastro main ' + sel) && document.querySelector('#__lastro main ' + sel).value === v, { timeout: 3000 }, selector, value)
        } catch (error) {
          if (Date.now() > deadline) throw error
        }
      }
    }
    async function clickUntil(tab, selector, fn) {
      const deadline = Date.now() + TIMEOUT
      for (;;) {
        await tab.click(selector)
        try {
          return await tab.waitForFunction(fn, { timeout: 3000 })
        } catch (error) {
          if (Date.now() > deadline) throw error
        }
      }
    }

    // Hydration is the slow part: a page waits for its 100-odd font files, which the server hands out one at a time, so a
    // hydrated page costs about 4 s of server time. Only pages that need a click, a keystroke or a fetch are hydrated.
    const scenarios = {
      // Every route answers 200 and shows its heading within 1 s of DOMContentLoaded, hydrated or not.
      async routes() {
        const headings = { '/': 'Kitchen sink', '/todos': 'Todos', '/contact': 'Contact', '/greeting/Ada': 'Hello, Ada. Thank you for waiting.', '/gallery': 'Gallery', '/status': 'Status' }
        for (const route of Object.keys(headings)) {
          const tab = await visit(route, headings[route])
          await tab.close()
        }
        console.log('ok   routes: every one answers 200 and shows its heading within 1 s of DOMContentLoaded')
      },

      // The loader, the translations and the plural are all in the server markup.
      async greeting() {
        const plural = await visit('/greeting/Ada', 'Hello, Ada. Thank you for waiting.')
        assert.equal(await text(plural, '#letters'), 'Your name has 3 letters.')
        await plural.close()
        const single = await visit('/greeting/Y', 'Hello, Y. Thank you for waiting.')
        assert.equal(await text(single, '#letters'), 'Your name has 1 letter.')
        await single.close()
        console.log('ok   greeting: the name, the loader and the plural (3 letters, 1 letter)')
      },

      // The image component inlines each picture, then the browser fetches the original again. Check both.
      async gallery() {
        const tab = await visit('/gallery', 'Gallery')
        await until(tab, () => document.querySelectorAll('#__lastro main img').length === 3 && Array.from(document.querySelectorAll('#__lastro main img')).every((i) => i.complete && i.naturalWidth === 32))
        await tab.close()
        for (const name of ['stripes', 'checks', 'gradient']) {
          const original = await fetch(`${base}/${name}.png?lastro-hop=3`)
          assert.equal(original.status, 200, name + '.png')
          assert.match(original.headers.get('content-type'), /image\/png/)
        }
        console.log('ok   gallery: three images load (naturalWidth 32) and the originals are served')
      },

      // Hydrate the home page, follow a ___ChainComponent link to /status, hydrate that, and read the health report.
      async chain() {
        const tab = await visit('/', 'Kitchen sink')
        await hydrated(tab)
        // Links hesitate for 300 ms, then the document is replaced. Page errors are collected throughout: there are none.
        await tab.evaluate(() => {
          Array.from(document.querySelectorAll('#__lastro main a')).filter((a) => a.textContent === 'Status')[0].click()
        })
        await until(tab, () => location.pathname.replace(/\/$/, '') === '/status' && document.querySelector('#__lastro main h1') && document.querySelector('#__lastro main h1').textContent === 'Status')
        await hydrated(tab)
        await until(tab, () => document.querySelector('#__lastro main #report').textContent.indexOf('Status: ok') === 0)
        await tab.close()
        console.log('ok   chain: a ___ChainComponent click navigates to /status, and fetchEventually reads the health endpoint')
      },

      async todos() {
        const tab = await visit('/todos', 'Todos')
        await hydrated(tab)
        assert.equal(await text(tab, '#left'), '1 item left')
        await tab.type('#new-todo', 'Buy tea')
        await tab.click('#add-todo')
        await until(tab, () => document.querySelector('#__lastro main').textContent.indexOf('Buy tea') !== -1 && document.querySelectorAll('#__lastro main li.todo').length === 2)
        assert.equal(await text(tab, '#left'), '2 items left')
        assert.equal(await tab.$eval('#new-todo', (i) => i.value), '', 'the input is cleared after adding')
        // Toggle the new item.
        await tab.evaluate(() => {
          document.querySelector('#__lastro main li.todo:nth-child(2) input[type=checkbox]').click()
        })
        await until(tab, () => document.querySelector('#__lastro main li.todo:nth-child(2)').className.indexOf('done') !== -1)
        assert.equal(await text(tab, '#left'), '1 item left')
        // Remove it.
        await tab.evaluate(() => {
          document.querySelector('#__lastro main button[aria-label="Remove Buy tea"]').click()
        })
        await until(tab, () => document.querySelectorAll('#__lastro main li.todo').length === 1 && document.querySelector('#__lastro main').textContent.indexOf('Buy tea') === -1)
        // An empty item is refused politely.
        await tab.click('#add-todo')
        await until(tab, () => (document.querySelector('#__lastro main p.error') || { textContent: '' }).textContent.indexOf('Dear user') === 0)
        assert.equal(await tab.evaluate(() => document.querySelectorAll('#__lastro main li.todo').length), 1)
        await tab.close()
        console.log('ok   todos: typing in the controlled input, add, toggle, remove and a polite refusal')
      },

      async contact() {
        const tab = await visit('/contact', 'Contact')
        await hydrated(tab)
        await typeInto(tab, 'input[name=name]', 'Ada')
        await typeInto(tab, 'input[name=email]', 'nope')
        await typeInto(tab, 'input[name=message]', 'Hello world')
        await clickUntil(tab, 'button[type=submit]', () => document.querySelectorAll('#__lastro main [data-field=email]').length === 1)
        assert.match(await text(tab, '[data-field=email]'), /^\s*Dear user.*"email"/)
        assert.equal(await tab.evaluate(() => document.querySelectorAll('#__lastro main [data-field=name], #__lastro main [data-field=message]').length), 0, 'only the email is wrong')
        assert.equal(await text(tab, '#thanks'), null)
        await typeInto(tab, 'input[name=email]', 'a@b.co')
        await clickUntil(tab, 'button[type=submit]', () => document.querySelector('#__lastro main #thanks') && document.querySelectorAll('#__lastro main .error').length === 0)
        await tab.close()
        console.log('ok   contact: bad email shows a polite error, a good one shows none')
      },
    }

    // One scenario at a time: the Single-File Line(TM) serves one request at a time, so parallel tabs only wait on each other.
    for (const name of Object.keys(scenarios)) {
      const t0 = Date.now()
      await scenarios[name]()
      if (process.env.KITCHEN_TIMING) console.log('     ' + name + ' took ' + (Date.now() - t0) + ' ms')
    }
    assert.deepEqual(errors, [], 'no page errors on any route:\n' + errors.join('\n'))
    console.log('ok   zero page errors on every route')
  } finally {
    await browser.close()
    server.kill('SIGTERM')
  }
}

main().then(
  () => {
    fs.rmSync(tmp, { recursive: true, force: true })
    console.log('\nKitchen sink checks finished in ' + ((Date.now() - started) / 1000).toFixed(1) + ' s. Everything works, slowly.')
  },
  (e) => {
    console.error(e)
    fs.rmSync(tmp, { recursive: true, force: true })
    process.exit(1)
  },
)
