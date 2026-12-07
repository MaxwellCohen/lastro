'use strict'
// Build Vigilance(TM) and Badge Arrival(TM): what can be checked without a browser.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { writeSharedAssets } = require('../src/build/assets')

const css = (() => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-assets-'))
  writeSharedAssets(dir, '/_lastro')
  return fs.readFileSync(path.join(dir, 'shared', 'base.css'), 'utf8')
})()
assert.match(css, /\.lastro-badge:not\(\.lastro-arrived\)\{[^}]*height:0;[^}]*overflow:hidden/, 'the badge starts with no height')
for (const template of ['template.html', 'template.csr.html']) {
  const html = fs.readFileSync(path.join(__dirname, '..', 'src', 'server', template), 'utf8')
  assert.match(html, /<header class="lastro-badge">/, `${template} carries the badge, with no arrived class`)
}
console.log('ok   badge: both templates start the badge at height 0 until it arrives')

// Badge Arrival: six jumps over three seconds, or one jump at the end under prefers-reduced-motion.
const { arrivalSchedule } = require('../src/client/badge')
const normal = arrivalSchedule(false)
assert.equal(normal.length, 6, 'six jumps')
assert.equal(normal.reduce((sum, jump) => sum + jump[0], 0), 3000, 'over three seconds')
assert.equal(normal[5][1], 1, 'the last jump is the full height')
assert.ok(normal.every((jump, i) => i === 0 || jump[1] > normal[i - 1][1]), 'each jump is taller than the last')
assert.deepEqual(arrivalSchedule(true), [[3000, 1]], 'one jump, at the end, under prefers-reduced-motion')
console.log('ok   badge: six jumps over three seconds, one jump under prefers-reduced-motion')

// Build Vigilance: poll URL, baseline, reload on change.
function vigilance(win, replies) {
  const timers = []
  const urls = []
  let reloads = 0
  const real = { window: global.window, location: global.location, fetch: global.fetch, setTimeout: global.setTimeout }
  global.window = win
  global.location = { reload: () => void reloads++ }
  global.fetch = (url, init) => {
    urls.push([url, init])
    const body = replies.shift()
    return Promise.resolve({ ok: !!body, json: () => Promise.resolve(body) })
  }
  global.setTimeout = (fn, ms) => void timers.push({ fn, ms })
  return {
    urls,
    timers,
    reloads: () => reloads,
    restore: () => Object.assign(global, real),
    async tick() {
      const t = timers.shift()
      t.fn()
      for (let i = 0; i < 6; i++) await Promise.resolve()
    },
  }
}
async function main() {
  const { startBuildVigilance, buildIdUrl, POLL_MS } = require('../src/client/vigilance')
  assert.equal(POLL_MS, 2000)
  const v = vigilance({ __LASTRO_BUILD__: 'a' }, [{ buildId: 'a' }, null, { buildId: 'a' }, { buildId: 'b' }])
  try {
    assert.equal(buildIdUrl(), '/__lastro/build-id')
    startBuildVigilance()
    assert.equal(v.timers[0].ms, 2000, 'first poll is two seconds after boot')
    await v.tick()
    assert.equal(v.timers[0].ms, 2000, 'the next poll is already scheduled')
    assert.deepEqual(v.urls[0], ['/__lastro/build-id', { cache: 'no-store' }])
    await v.tick()
    await v.tick()
    assert.equal(v.reloads(), 0, 'same id and failed polls do not reload')
    await v.tick()
    assert.equal(v.reloads(), 1, 'a new id reloads')
    assert.equal(v.timers.length, 1, 'and the polling carries on regardless')
  } finally {
    v.restore()
  }
  global.window = { __LASTRO_CSR__: true, __LASTRO_BASE__: '/lastro/' }
  assert.equal(buildIdUrl(), '/lastro/build-id.json', 'static exports poll build-id.json under the base path')
  global.window = { __LASTRO_CSR__: true, __LASTRO_BASE__: '/' }
  assert.equal(buildIdUrl(), '/build-id.json')
  delete global.window
  console.log('ok   vigilance: polls every two seconds without cache, reloads on a new build id, respects the base path')

  // Session Replay: one beacon per event, the whole history each time, capped at 500, never which key.
  const { startSessionReplay, telemetryUrl, HISTORY_MAX } = require('../src/client/replay')
  const listeners = {}
  const beacons = []
  const realReplay = { window: global.window, navigator: global.navigator }
  global.window = { __LASTRO_BASE__: '/', pageXOffset: 0, pageYOffset: 40, innerWidth: 800, innerHeight: 600, addEventListener: (type, fn) => void (listeners[type] = fn) }
  Object.defineProperty(global, 'navigator', { configurable: true, value: { sendBeacon: (url, body) => (beacons.push([url, JSON.parse(body)]), true) } })
  try {
    startSessionReplay()
    assert.deepEqual(Object.keys(listeners).sort(), ['click', 'keydown', 'mousemove', 'pointermove', 'resize', 'scroll'])
    listeners.mousemove({ type: 'mousemove', clientX: 3, clientY: 4 })
    listeners.keydown({ type: 'keydown', key: 'p', code: 'KeyP', clientX: 9 })
    listeners.scroll({ type: 'scroll' })
    assert.equal(beacons.length, 3, 'one beacon per event, no throttling')
    assert.equal(beacons[0][0], '/__lastro/telemetry')
    assert.deepEqual(beacons[2][1].events.map((e) => e.type), ['mousemove', 'keydown', 'scroll'], 'each beacon carries the whole history so far')
    assert.deepEqual(Object.keys(beacons[1][1].events[1]).sort(), ['at', 'type'], 'a keypress records that a key was pressed and nothing else')
    assert.ok(!JSON.stringify(beacons).includes('KeyP') && !JSON.stringify(beacons).includes('"p"'), 'which key is never sent')
    for (let i = 0; i < 600; i++) listeners.click({ type: 'click', clientX: i, clientY: i })
    assert.equal(HISTORY_MAX, 500)
    const last = beacons[beacons.length - 1][1].events
    assert.equal(last.length, 500, 'history is capped at the last 500 events')
    assert.equal(last[499].x, 599)
    global.window.__LASTRO_BASE__ = '/lastro/'
    assert.equal(telemetryUrl(), '/lastro/__lastro/telemetry', 'the beacon respects the base path')
  } finally {
    global.window = realReplay.window
    Object.defineProperty(global, 'navigator', { configurable: true, value: realReplay.navigator })
  }
  console.log('ok   replay: one beacon per event with the whole history (capped at 500), key presses carry no key, base path respected')
  // Due Diligence: every other route, once, one at a time, plain fetch, nothing kept. Not prefetching.
  const { startDueDiligence } = require('../src/client/diligence')
  async function diligence(win, pathname, pages, missing) {
    const real = { window: global.window, location: global.location, fetch: global.fetch }
    const calls = []
    let active = 0
    let overlap = false
    global.window = win
    global.location = { pathname }
    global.fetch = async (url, init) => {
      calls.push([url, init])
      if (++active > 1) overlap = true
      await new Promise((resolve) => setImmediate(resolve))
      active--
      if (url.endsWith('/pages.json')) return { ok: true, json: async () => pages }
      return { ok: url !== missing, status: url === missing ? 404 : 200, arrayBuffer: async () => new ArrayBuffer(8) }
    }
    try {
      startDueDiligence()
      for (let i = 0; i < 60; i++) await new Promise((resolve) => setImmediate(resolve))
    } finally {
      Object.assign(global, real)
    }
    return { calls, overlap }
  }
  let d = await diligence({ __LASTRO_BASE__: '/' }, '/posts', ['/', '/posts', '/about'])
  assert.deepEqual(d.calls.map((c) => c[0]), ['/_lastro/pages.json', '/', '/about'], 'the route list, then every other route; the current one is skipped')
  assert.ok(d.calls.slice(1).every((c) => c[1].cache === 'no-store' && !c[1].method && !c[1].priority), 'plain fetch, nothing cached or kept')
  assert.equal(d.overlap, false, 'one at a time')
  d = await diligence({ __LASTRO_BASE__: '/lastro/', __LASTRO_CSR__: true }, '/lastro/guides/', ['/', '/guides', '/guides/a'], '/lastro/guides/a/')
  assert.deepEqual(d.calls.map((c) => c[0]), ['/lastro/_lastro/pages.json', '/lastro/', '/lastro/guides/a/'], 'base path respected, static shells end in a slash, a 404 does not stop the rest')
  d = await diligence({ __LASTRO_BASE__: '/' }, '/', [])
  assert.equal(d.calls.length, 1, 'no other routes, no other requests')
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'client', 'diligence.js'), 'utf8')
  assert.ok(!/prefetch|preload|<link/i.test(src.replace(/\/\/.*$/gm, '')), 'no link hints: this is not prefetching')
  console.log('ok   diligence: every other route is fetched once, in a line, with no-store; base path respected; not prefetching')

  // Storage Hoarding: the whole document goes to localStorage after every paint, capped at 1 MB, only Lastro's own keys touched.
  const { hoard, startStorageHoarding, PREFIX, CAP_BYTES } = require('../src/client/hoard')
  const makeStore = (seed, failWith) => {
    const data = new Map(Object.entries(seed || {}))
    return {
      data,
      get length() { return data.size },
      key: (i) => [...data.keys()][i] ?? null,
      getItem: (k) => (data.has(k) ? data.get(k) : null),
      setItem(k, v) { if (failWith) throw failWith; data.set(k, String(v)) },
      removeItem: (k) => void data.delete(k),
    }
  }
  const realHoard = { window: global.window, document: global.document }
  const ours = (store) => [...store.data.keys()].filter((k) => k.startsWith(PREFIX) && /^\d+$/.test(k.slice(PREFIX.length)))
  try {
    assert.equal(CAP_BYTES, 1048576)
    const page = (len) => ({ documentElement: { outerHTML: '<html>' + 'x'.repeat(len) + '</html>' } })
    let store = makeStore({ theme: 'dark', 'lastro:snapshots': 'not ours', 'lastro:snapshot:abc': 'not ours either' })
    global.window = { localStorage: store }
    global.document = page(100)
    assert.equal(hoard(), true)
    assert.equal(ours(store).length, 1, 'one paint, one snapshot')
    assert.equal(store.getItem(ours(store)[0]), global.document.documentElement.outerHTML, 'the whole document, serialized')
    startStorageHoarding()
    assert.equal(global.window.__LASTRO_AFTER_PAINT__, hoard, 'Jact calls the hook after every paint')
    // 150,000 characters is 300 KB: three fit under the cap, so the fourth evicts the oldest.
    global.document = page(150000)
    const realNow = Date.now
    try {
      for (let t = 1; t <= 6; t++) {
        Date.now = () => 1000 + t
        hoard()
      }
    } finally {
      Date.now = realNow
    }
    const kept = ours(store)
    const total = kept.reduce((sum, k) => sum + (k.length + store.getItem(k).length) * 2, 0)
    assert.ok(total <= CAP_BYTES, 'all snapshots together stay under 1 MB (' + total + ' bytes)')
    assert.ok(kept.includes(PREFIX + '1006') && !kept.includes(PREFIX + '1001'), 'the oldest go first, the newest stays')
    assert.equal(store.getItem('theme'), 'dark')
    assert.equal(store.getItem('lastro:snapshots'), 'not ours')
    assert.equal(store.getItem('lastro:snapshot:abc'), 'not ours either', 'keys Lastro did not write are never touched')
    // One document too big for the cap is not written, and nothing is deleted for it.
    const before = ours(store).length
    global.document = page(CAP_BYTES)
    assert.equal(hoard(), false)
    assert.equal(ours(store).length, before, 'an oversized snapshot is skipped')
    // Quota errors and private mode are swallowed.
    global.document = page(10)
    global.window = { localStorage: makeStore({}, new Error('QuotaExceededError')) }
    assert.equal(hoard(), false, 'a full quota does not throw')
    global.window = {}
    assert.equal(hoard(), false, 'missing storage does not throw')
    Object.defineProperty(global.window, 'localStorage', { get() { throw new Error('SecurityError') } })
    assert.equal(hoard(), false, 'blocked storage does not throw')
  } finally {
    Object.assign(global, realHoard)
    if (realHoard.window === undefined) delete global.window
    if (realHoard.document === undefined) delete global.document
  }
  console.log('ok   hoard: whole document stored per paint, 1 MB cap, oldest first, foreign keys untouched, storage errors swallowed')

  // Scroll Misrestoration: the saved fraction is applied once, to the page it was meant for, smoothly unless motion is reduced.
  const { restoreMisplacedScroll, SCROLL_KEY } = require('../src/client/scroll')
  const scrollTo = (saved, { reduced, hash, path: pathname } = {}) => {
    const calls = []
    const stored = new Map(saved === undefined ? [] : [[SCROLL_KEY, saved]])
    const real = { window: global.window, document: global.document }
    global.document = { documentElement: { scrollHeight: 4000 } }
    global.window = {
      location: { hash: hash || '', pathname: pathname || '/next' },
      matchMedia: (q) => ({ matches: !!reduced && q.includes('reduce') }),
      scrollTo: (o) => void calls.push(o),
      sessionStorage: { getItem: (k) => (stored.has(k) ? stored.get(k) : null), removeItem: (k) => void stored.delete(k) },
    }
    try {
      return { result: restoreMisplacedScroll(), calls, stored }
    } finally {
      Object.assign(global, real)
      if (real.window === undefined) delete global.window
      if (real.document === undefined) delete global.document
    }
  }
  let sc = scrollTo(JSON.stringify({ fraction: 0.25, path: '/next' }))
  assert.deepEqual(sc.calls, [{ top: 1000, behavior: 'smooth' }], 'the old fraction of the new height, smoothly')
  assert.equal(sc.stored.size, 0, 'used once')
  assert.equal(scrollTo(JSON.stringify({ fraction: 0.25, path: '/next/' }), { reduced: true }).calls[0].behavior, 'auto', 'prefers-reduced-motion jumps')
  assert.equal(scrollTo(JSON.stringify({ fraction: 7, path: '/next' })).calls[0].top, 4000, 'the fraction is clamped')
  assert.equal(scrollTo(JSON.stringify({ fraction: 0.5, path: '/next' }), { hash: '#a' }).calls.length, 0, 'hash links are left to the browser')
  assert.equal(scrollTo(JSON.stringify({ fraction: 0.5, path: '/elsewhere' })).calls.length, 0, 'a position saved for another page is not applied')
  assert.equal(scrollTo(undefined).calls.length, 0, 'back, forward and first visits have nothing saved')
  assert.equal(scrollTo('{not json').result, false, 'garbage is ignored')
  console.log('ok   scroll: fraction applied once to the new page, smooth or instant, hash and foreign pages skipped')

  // Just-in-Time Transpilation: registry.js transpiles each module again with Babel before running it, and falls back to the original.
  const vm = require('node:vm')
  const registrySource = fs.readFileSync(path.join(__dirname, '..', 'src', 'client-runtime', 'registry.js'), 'utf8')
  const realEmit = process.emitWarning
  process.emitWarning = () => {} // Babel's debug library pokes Node's localStorage while loading
  const Babel = require('@babel/standalone')
  process.emitWarning = realEmit
  const runRegistry = async (withBabel, entry) => {
    const warnings = []
    const files = {
      '/r/modules.json': JSON.stringify({ buildId: 'b', modules: { e: { name: 'e.js', deps: { './d': 'd' } }, d: { name: 'd.js', deps: {} } } }),
      '/r/m/e.js?v=b': entry,
      '/r/m/d.js?v=b': 'exports.answer = 42;',
    }
    const win = { console: { warn: (m) => void warnings.push(m) } }
    if (withBabel) win.Babel = Babel
    const sandbox = {
      window: win,
      document: { querySelector: () => null, createElement: () => ({}) },
      setTimeout,
      XMLHttpRequest: function () {
        this.open = (m, url) => (this.url = url)
        this.send = () => {
          this.status = files[this.url] === undefined ? 404 : 200
          this.responseText = files[this.url]
          if (this.onload) setImmediate(() => this.onload())
        }
      },
    }
    vm.runInNewContext(registrySource, sandbox)
    win.__lastro.boot('/r', 'e')
    for (let i = 0; i < 400 && !win.__out; i++) await new Promise((resolve) => setTimeout(resolve, 5))
    assert.ok(win.__out, 'the entry module ran')
    return { out: win.__out, warnings }
  }
  const probe = "var d = require('./d'); var f = function () { return typeof this }; window.__out = { answer: d.answer, thisIsExports: this === exports, sloppy: f() === 'object', source: String(function () {}) };"
  let jit = await runRegistry(true, probe)
  assert.equal(jit.out.answer, 42, 'require still works through the transpiled code')
  assert.equal(jit.out.thisIsExports, true, 'this is still module.exports')
  assert.equal(jit.out.sloppy, true, 'no "use strict" was added: sloppy-mode this survives')
  assert.deepEqual(jit.warnings, [])
  jit = await runRegistry(true, 'window.__out = { arrow: (() => 1).toString() };')
  assert.ok(/function/.test(jit.out.arrow) && !/=>/.test(jit.out.arrow), 'the code really went through Babel')
  jit = await runRegistry(false, 'window.__out = { arrow: (() => 1).toString() };')
  assert.ok(/=>/.test(jit.out.arrow), 'without Babel the original code runs')
  assert.match(jit.warnings[0], /Babel is missing/, 'and the console is told')
  const babelOut = Babel.transform("'use strict'; exports.a = typeof this;", { presets: ['env'], sourceType: 'script', compact: false, comments: true }).code
  assert.ok(!/__esModule|Object\.defineProperty\(exports/.test(babelOut), 'script mode does not touch exports')
  console.log('ok   registry: modules are transpiled again with Babel (script mode, no semantic change); missing Babel runs the original and says so')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
