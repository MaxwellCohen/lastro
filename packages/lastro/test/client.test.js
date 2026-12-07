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

  // Session Replay: counted in memory, capped, and nothing is sent: no beacon, no request, no position, no key.
  const { startSessionReplay, EVENT_CAP } = require('../src/client/replay')
  const listeners = {}
  const beacons = []
  const fetched = []
  const realReplay = { window: global.window, navigator: global.navigator, fetch: global.fetch }
  global.window = { __LASTRO_BASE__: '/', pageXOffset: 0, pageYOffset: 40, innerWidth: 800, innerHeight: 600, addEventListener: (type, fn) => void (listeners[type] = fn) }
  Object.defineProperty(global, 'navigator', { configurable: true, value: { sendBeacon: (url, body) => (beacons.push([url, body]), true) } })
  global.fetch = (...args) => (fetched.push(args), Promise.resolve({}))
  try {
    const replay = startSessionReplay()
    assert.deepEqual(Object.keys(listeners).sort(), ['click', 'keydown', 'mousemove', 'pointermove', 'resize', 'scroll'])
    listeners.mousemove({ type: 'mousemove', clientX: 3, clientY: 4 })
    listeners.keydown({ type: 'keydown', key: 'p', code: 'KeyP', clientX: 9 })
    listeners.scroll({ type: 'scroll' })
    assert.equal(replay.events(), 3, 'every event is counted')
    assert.equal(beacons.length + fetched.length, 0, 'and nothing is sent anywhere')
    for (let i = 0; i < EVENT_CAP + 50; i++) listeners.click({ type: 'click', clientX: i, clientY: i })
    assert.equal(EVENT_CAP, 10000)
    assert.equal(replay.events(), EVENT_CAP, 'the count is capped')
    assert.equal(beacons.length + fetched.length, 0, 'still nothing sent')
    assert.ok(Object.keys(replay).join() === 'events', 'no history, no positions: only a count is exposed')
    assert.equal(startSessionReplay.length, 0)
  } finally {
    global.window = realReplay.window
    Object.defineProperty(global, 'navigator', { configurable: true, value: realReplay.navigator })
    global.fetch = realReplay.fetch
  }
  console.log('ok   replay: events are counted in memory and capped; nothing is sent, no position or key is kept')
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

  // Storage Hoarding: counts and filler go to localStorage after every paint (never page content), capped at 1 MB, only Lastro's own keys touched, cleared on pagehide.
  const { hoard, startStorageHoarding, clearHoard, PREFIX, CAP_BYTES } = require('../src/client/hoard')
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
    const page = (len) => ({ getElementsByTagName: () => new Array(len), body: { textContent: 'private words '.repeat(3) } })
    let store = makeStore({ theme: 'dark', 'lastro:snapshots': 'not ours', 'lastro:snapshot:abc': 'not ours either' })
    global.window = { localStorage: store }
    global.document = page(100)
    assert.equal(hoard(), true)
    assert.equal(ours(store).length, 1, 'one paint, one snapshot')
    const snapshot = store.getItem(ours(store)[0])
    const [counts, ...fillerLines] = snapshot.split('\n')
    assert.deepEqual(Object.keys(JSON.parse(counts)), ['at', 'nodes', 'characters'], 'a snapshot is its counts')
    assert.equal(JSON.parse(counts).nodes, 100)
    assert.equal(JSON.parse(counts).characters, 'private words '.repeat(3).length)
    assert.ok(!snapshot.includes('private'), 'no page content is ever stored')
    assert.ok(/^(lastro )+/.test(fillerLines.join('\n')) && fillerLines.join('\n').replace(/lastro /g, '').length <= 7, 'the rest is deterministic filler')
    const pagehide = []
    global.window.addEventListener = (type, fn) => void pagehide.push([type, fn])
    startStorageHoarding()
    assert.equal(global.window.__LASTRO_AFTER_PAINT__, hoard, 'Jact calls the hook after every paint')
    assert.equal(pagehide[0][0], 'pagehide', 'and a pagehide listener is registered')
    // 100,000 characters is 200 KB: five fit under the cap, so the sixth evicts the oldest.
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
    // Leaving the page clears every key Lastro wrote and nothing else.
    assert.ok(ours(store).length > 0)
    pagehide[0][1]()
    assert.equal(ours(store).length, 0, 'pagehide removes the snapshots')
    assert.equal(store.getItem('theme'), 'dark', 'foreign keys survive')
    assert.equal(store.getItem('lastro:snapshot:abc'), 'not ours either')
    assert.equal(clearHoard(), 0, 'nothing left to clear')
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
  console.log('ok   hoard: only counts and filler stored per paint, 1 MB cap, oldest first, cleared on pagehide, foreign keys untouched, storage errors swallowed')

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
  assert.deepEqual(sc.calls, [{ top: 120, behavior: 'smooth' }], 'the old fraction of the new height, smoothly, but never more than 120 px')
  assert.equal(sc.stored.size, 0, 'used once')
  assert.equal(scrollTo(JSON.stringify({ fraction: 0.01, path: '/next' })).calls[0].top, 40, 'a small fraction is left as it was')
  const reducedScroll = scrollTo(JSON.stringify({ fraction: 0.25, path: '/next/' }), { reduced: true })
  assert.equal(reducedScroll.calls.length, 0, 'under prefers-reduced-motion the page starts at the top')
  assert.equal(reducedScroll.stored.size, 0, 'and the saved value is still used up')
  assert.equal(scrollTo(JSON.stringify({ fraction: 7, path: '/next' })).calls[0].top, 120, 'the fraction is clamped, and so is the jump')
  // The first heading stays on screen: an h1 whose bottom is at 60 px allows at most 44 px of scroll.
  const withHeading = (query) => {
    const real = global.document
    global.document = { documentElement: { scrollHeight: 4000 }, querySelector: query }
    const calls = []
    const saved = global.window
    global.window = { location: { hash: '', pathname: '/next' }, pageYOffset: 0, matchMedia: () => ({ matches: false }), scrollTo: (o) => void calls.push(o), sessionStorage: { getItem: () => JSON.stringify({ fraction: 0.5, path: '/next' }), removeItem() {} } }
    try {
      restoreMisplacedScroll()
    } finally {
      global.document = real
      global.window = saved
      if (saved === undefined) delete global.window
      if (real === undefined) delete global.document
    }
    return calls
  }
  assert.equal(withHeading((selector) => (selector === 'h1' ? { getBoundingClientRect: () => ({ bottom: 60 }) } : null))[0].top, 44, 'the h1 is still partly on screen')
  assert.equal(withHeading((selector) => (selector === 'main' ? { getBoundingClientRect: () => ({ bottom: 1000 }) } : null))[0].top, 120, 'main content stands in when there is no h1')
  assert.equal(withHeading((selector) => (selector === 'h1' ? { getBoundingClientRect: () => ({ bottom: 5 }) } : null))[0].top, 0, 'a heading at the very top means no scroll at all')
  assert.equal(scrollTo(JSON.stringify({ fraction: 0.5, path: '/next' }), { hash: '#a' }).calls.length, 0, 'hash links are left to the browser')
  assert.equal(scrollTo(JSON.stringify({ fraction: 0.5, path: '/elsewhere' })).calls.length, 0, 'a position saved for another page is not applied')
  assert.equal(scrollTo(undefined).calls.length, 0, 'back, forward and first visits have nothing saved')
  assert.equal(scrollTo('{not json').result, false, 'garbage is ignored')
  console.log('ok   scroll: fraction applied once to the new page, clamped to 120 px and to keep the heading on screen, skipped under reduced motion, hash and foreign pages skipped')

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

  // Font Completeness: the build copies and declares every WOFF2 Fontsource ships; the client loads each declared face, one at a time.
  const fontDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-fonts-'))
  writeSharedAssets(fontDir, '/_lastro', 'abc123')
  const fontsource = path.dirname(require.resolve('@fontsource/roboto/package.json', { paths: [path.join(__dirname, '..')] }))
  const shipped = fs.readdirSync(path.join(fontsource, 'files')).filter((f) => f.endsWith('.woff2'))
  const copied = fs.readdirSync(path.join(fontDir, 'shared', 'fonts'))
  const baseCss = fs.readFileSync(path.join(fontDir, 'shared', 'base.css'), 'utf8')
  assert.equal(shipped.length, 84, 'Fontsource ships 84 WOFF2 files for Roboto')
  for (const file of shipped) {
    assert.ok(copied.includes(file), `${file} is copied`)
    assert.ok(baseCss.includes(`/_lastro/shared/fonts/${file}?v=abc123")`), `${file} is declared, versioned`)
  }
  for (const legacy of ['roboto-400.woff2', 'roboto-700.woff2', 'roboto-400i.woff2']) assert.ok(copied.includes(legacy) && baseCss.includes(`fonts/${legacy}"`), `${legacy} keeps working`)
  const faceRules = baseCss.match(/@font-face\{[^}]*\}/g).filter((rule) => rule.includes('"Lastro Sans"'))
  assert.equal(faceRules.length, 87, 'eighty-four new faces and the original three')
  assert.ok(faceRules.every((rule) => rule.includes('font-display:block')), 'every face blocks')
  assert.ok(/@font-face\{font-family:"Lastro Suspense";font-display:swap;/.test(baseCss), 'the font that never arrives does not hide the text while it fails to')
  const fresh = faceRules.filter((rule) => rule.includes('unicode-range:'))
  assert.equal(fresh.length, 84, 'every new face carries the unicode-range Fontsource gave it')
  const unicode = JSON.parse(fs.readFileSync(path.join(fontsource, 'unicode.json'), 'utf8'))
  const latinExt = faceRules.find((rule) => rule.includes('roboto-latin-ext-300-italic.woff2'))
  assert.ok(latinExt.includes('font-weight:300;font-style:italic') && latinExt.includes('unicode-range:' + unicode['latin-ext']), 'weight, style and range come from Fontsource')
  assert.ok(baseCss.indexOf('roboto-latin-400-normal.woff2') < baseCss.indexOf('fonts/roboto-400.woff2'), 'the original three are declared last, so they still win')
  // Layer Generosity: every childless element is invited to a compositor layer. Elements with children are not, because
  // will-change: transform would make them the containing block of any position:fixed descendant (overlays, the bubble).
  assert.equal(baseCss.match(/will-change/g).length, 1, 'one will-change rule')
  assert.ok(baseCss.includes('*:not(:has(*)){will-change:transform,opacity}'), 'childless elements get will-change: transform, opacity')
  console.log('ok   base.css: Layer Generosity invites every childless element to its own layer, and no element that could hold a fixed descendant')
  fs.rmSync(fontDir, { recursive: true, force: true })

  const { declaredFaces, loadEveryFont, firstCodePoint } = require('../src/client/fonts')
  const fakeFaces = faceRules.map((rule) => ({ family: '"Lastro Sans"', weight: /font-weight:(\d+)/.exec(rule)[1], style: /font-style:(\w+)/.exec(rule)[1], unicodeRange: (/unicode-range:([^}]+)/.exec(rule) || [])[1] || 'U+0-10FFFF' }))
  fakeFaces.push({ family: 'Lastro Suspense', weight: 'normal', style: 'normal', unicodeRange: 'U+0-10FFFF' })
  const loads = []
  let loading = 0
  let overlap = false
  const fakeFonts = {
    forEach: (fn) => fakeFaces.forEach(fn),
    load: (font, text) => {
      loads.push([font, text])
      if (++loading > 1) overlap = true
      return new Promise((resolve) => setImmediate(() => (loading--, resolve([]))))
    },
  }
  assert.equal(declaredFaces(fakeFonts).length, 87, 'only Lastro Sans faces are listed')
  assert.equal(firstCodePoint('U+0460-052F,U+1C80'), 0x460)
  assert.equal(firstCodePoint('U+0000-00FF'), 32, 'a control character is not a sample')
  const realFonts = Object.getOwnPropertyDescriptor(global, 'document')
  global.document = { fonts: fakeFonts }
  try {
    const total = await new Promise((resolve) => loadEveryFont(resolve))
    assert.equal(total, 87)
  } finally {
    if (realFonts) Object.defineProperty(global, 'document', realFonts)
    else delete global.document
  }
  assert.equal(loads.length, 87, 'document.fonts.load() is called once per face')
  assert.equal(overlap, false, 'one at a time: the next load starts after the last one finished')
  assert.equal(loads[0][0], declaredFaces(fakeFonts)[0][0], 'in declaration order')
  assert.ok(loads.some(([font, text]) => font === 'italic 300 16px "Lastro Sans"' && text === String.fromCharCode(0x100)), 'the sample character lies inside the face range (latin-ext starts at U+0100)')
  console.log('ok   fonts: every woff2 is copied and declared with its own unicode-range; every face is loaded one at a time')

  // Animated Favicon: a frame every 100 ms, one static frame under prefers-reduced-motion, a <link rel="icon"> made if missing.
  const { startAnimatedFavicon, drawFrame, FRAME_MS, FRAMES } = require('../src/client/favicon')
  function fakeElement(tagName) {
    const attrs = {}
    const el = { nodeType: 1, tagName, id: '', className: '', firstChild: null, nextSibling: null, parentNode: null, children: [] }
    el.hasAttribute = (k) => k in attrs
    el.getAttribute = (k) => attrs[k]
    el.setAttribute = (k, v) => void (attrs[k] = String(v))
    el.appendChild = (child) => {
      const last = el.children[el.children.length - 1]
      if (last) last.nextSibling = child
      else el.firstChild = child
      child.parentNode = el
      el.children.push(child)
      return child
    }
    return el
  }
  function faviconRun(reduced, withLink) {
    const root = fakeElement('HTML')
    const head = fakeElement('HEAD')
    root.appendChild(head)
    if (withLink) {
      const link = fakeElement('LINK')
      link.setAttribute('rel', 'icon')
      head.appendChild(link)
    }
    const doc = { nodeType: 9, firstChild: root, createElement: (tag) => (tag === 'canvas' ? canvas : fakeElement(tag.toUpperCase())) }
    let frames = 0
    const calls = []
    const canvas = { getContext: () => ({ clearRect: () => void calls.push('clear'), fillRect() {}, beginPath() {}, arc() {}, fill() {}, stroke() {} }), toDataURL: (type) => (calls.push(type), 'data:image/png;base64,' + ++frames) }
    const timers = []
    const real = { window: global.window, document: global.document, setInterval: global.setInterval }
    global.window = { matchMedia: (q) => ({ matches: reduced && /reduce/.test(q) }) }
    global.document = doc
    global.setInterval = (fn, ms) => void timers.push({ fn, ms })
    try {
      startAnimatedFavicon()
    } finally {
      Object.assign(global, real)
      if (real.window === undefined) delete global.window
      if (real.document === undefined) delete global.document
    }
    const link = () => head.children.filter((c) => c.tagName === 'LINK')
    return { timers, link, calls, frames: () => frames }
  }
  let fav = faviconRun(false, false)
  assert.equal(fav.link().length, 1, 'a <link> is created when the page has none')
  assert.equal(fav.link()[0].getAttribute('rel'), 'icon')
  assert.equal(fav.timers.length, 1)
  assert.equal(fav.timers[0].ms, FRAME_MS, 'every 100 ms')
  assert.equal(FRAME_MS, 100)
  assert.match(fav.link()[0].getAttribute('href'), /^data:image\/png;base64,1$/, 'the first frame is set straight away')
  fav.timers[0].fn()
  fav.timers[0].fn()
  assert.match(fav.link()[0].getAttribute('href'), /base64,3$/, 'each tick redraws and sets a new data URL')
  assert.ok(fav.calls.includes('image/png'), 'exported as PNG')
  fav = faviconRun(false, true)
  assert.equal(fav.link().length, 1, 'an existing <link rel="icon"> is reused')
  assert.match(fav.link()[0].getAttribute('href'), /^data:image\/png/)
  fav = faviconRun(true, false)
  assert.equal(fav.timers.length, 0, 'no timer under prefers-reduced-motion')
  assert.equal(fav.frames(), 1, 'exactly one static frame')
  assert.match(fav.link()[0].getAttribute('href'), /^data:image\/png/)
  const spans = []
  for (const tick of [0, 1, FRAMES]) {
    const rects = []
    drawFrame({ clearRect() {}, fillRect: (x) => void rects.push(x), beginPath() {}, arc() {}, fill() {}, stroke() {} }, tick)
    spans.push(rects[1])
  }
  assert.equal(spans[1] - spans[0], 1, 'the snail moves one pixel per frame')
  assert.equal(spans[2], spans[0], 'and starts over from the left')
  console.log('ok   favicon: redrawn every 100 ms as a PNG data URL on <link rel="icon"> (made if missing); one static frame under prefers-reduced-motion')

  // Proof of Work: SHA-256("<buildId>:<path>:<nonce>") with N leading zero bits, asked of crypto.subtle, behind an overlay with no <h1>.
  const { proveWork, solve, hasLeadingZeroBits, BITS, MAX_ATTEMPTS, MAX_MS } = require('../src/client/proof')
  const nodeCrypto = require('node:crypto')
  assert.equal(hasLeadingZeroBits(Uint8Array.of(0, 0b00111111), 10), true)
  assert.equal(hasLeadingZeroBits(Uint8Array.of(0, 0b01000000), 10), false)
  assert.equal(hasLeadingZeroBits(Uint8Array.of(1), 8), false)
  assert.equal(hasLeadingZeroBits(Uint8Array.of(255), 0), true)
  const real = await solve(nodeCrypto.webcrypto.subtle, 'build-1:/about', 12, { maxAttempts: 1000000, maxMs: 30000 })
  assert.equal(real.solved, true)
  assert.equal(real.attempts, real.nonce + 1)
  const hash = nodeCrypto.createHash('sha256').update(`build-1:/about:${real.nonce}`).digest()
  assert.ok(hash[0] === 0 && hash[1] >> 4 === 0, 'the answer really is SHA-256("<buildId>:<path>:<nonce>") with 12 leading zero bits')
  for (let nonce = 0; nonce < real.nonce; nonce++) assert.notEqual(nodeCrypto.createHash('sha256').update(`build-1:/about:${nonce}`).digest().readUInt16BE(0) >> 4, 0, 'and it is the first one')
  assert.ok(BITS >= 16 && BITS <= 22, 'the difficulty is chosen for about a second on a laptop')
  assert.equal(MAX_MS, 1500, 'a slow device never works for more than a second and a half')
  assert.ok(MAX_ATTEMPTS >= 8 * 2 ** BITS, 'the attempt cap is a generous multiple of the expected work')
  // A stub subtle: only the digest of nonce 37 is zeros.
  const seen = []
  const winning = { digest: async (algorithm, data) => (seen.push(new TextDecoder().decode(data)), new Uint8Array(32).fill(new TextDecoder().decode(data).endsWith(':37') ? 0 : 255).buffer) }
  const stubbed = await solve(winning, 'b:/p', 20, { maxAttempts: 1000, maxMs: 30000 })
  assert.deepEqual([stubbed.solved, stubbed.nonce, stubbed.attempts], [true, 37, 38])
  assert.equal(seen[0], 'b:/p:0', 'the nonce goes last, after the build id and the path')
  const never = { digest: async () => new Uint8Array(32).fill(255).buffer }
  const capped = await solve(never, 'b:/p', 20, { maxAttempts: 100, maxMs: 30000 })
  assert.deepEqual([capped.solved, capped.attempts], [false, 100], 'the attempt cap ends the search')
  const timed = await solve(never, 'b:/p', 20, { maxAttempts: 1000000, maxMs: 0 })
  assert.equal(timed.solved, false, 'the time cap ends the search')
  assert.ok(timed.attempts < 1000, 'after the first batch')
  function fakeNode(tagName) {
    const el = { nodeType: 1, tagName, style: {}, attrs: {}, children: [], parentNode: null, textContent: '', offsetHeight: 0, focused: 0 }
    el.setAttribute = (k, v) => void (el.attrs[k] = String(v))
    el.getAttribute = (k) => el.attrs[k]
    el.appendChild = (child) => (el.children.push(child), (child.parentNode = el), child)
    el.removeChild = (child) => (el.children.splice(el.children.indexOf(child), 1), (child.parentNode = null), child)
    el.focus = () => void el.focused++
    return el
  }
  const everyNode = (el) => el.children.reduce((all, c) => all.concat(everyNode(c)), [el])
  async function proofRun({ subtle, reduced, options }) {
    const body = fakeNode('BODY')
    const created = []
    const saved = { window: global.window, document: global.document, location: global.location }
    global.window = { crypto: subtle ? { subtle } : undefined, matchMedia: (q) => ({ matches: reduced && /reduce/.test(q) }), __LASTRO_CSR__: true, __LASTRO_BUILD__: 'build-9' }
    global.document = { body, createElement: (tag) => (created.push(fakeNode(tag.toUpperCase())), created[created.length - 1]) }
    global.location = { host: 'example.test', pathname: '/about' }
    let done = 0
    let during = null
    try {
      proveWork(() => void done++, options)
      during = everyNode(body)
      const doneEarly = done
      for (let i = 0; i < 400 && done === 0; i++) await new Promise((resolve) => setImmediate(resolve))
      return { done, doneEarly, during, after: everyNode(body), created }
    } finally {
      Object.assign(global, saved)
      for (const k of ['window', 'document', 'location']) if (saved[k] === undefined) delete global[k]
    }
  }
  const { dump } = require('../src/client/logger')
  const digests = []
  const slow = { digest: async (a, data) => (digests.push(new TextDecoder().decode(data)), new Uint8Array(32).fill(255).buffer) }
  let run = await proofRun({ subtle: slow, reduced: false, options: { maxAttempts: 96, bits: 20 } })
  assert.equal(run.done, 1, 'the page is mounted anyway when the cap is reached')
  assert.equal(run.doneEarly, 0, 'and not before the work is over')
  assert.equal(digests.length, 96)
  assert.equal(digests[0], 'build-9:/about:0', 'the prefix is the build id and the path')
  const overlayText = run.during.map((e) => e.textContent).join(' ')
  assert.match(overlayText, /Lastro is doing some arithmetic\. It is not for anything\./)
  assert.ok(!/checking your browser|security|bot|accessing/i.test(overlayText), 'the notice does not imitate a security check')
  assert.match(overlayText, /The page is already rendered\. Carry on\./)
  assert.match(overlayText, /Attempts: 0/)
  assert.equal(run.during.some((e) => e.style.bottom !== undefined || e.style.right !== undefined), false, 'the notice sits in a corner and never covers the page')
  assert.equal(run.during.some((e) => e.tagName === 'H1'), false, 'the interstitial has no <h1>: the page keeps its own')
  assert.equal(run.created.some((e) => e.focused > 0), false, 'nothing takes focus')
  assert.equal(run.during.filter((e) => e.tagName === 'STYLE').length, 1, 'the spinner has keyframes')
  assert.ok(run.during.some((e) => /lastro-proof-spin/.test(e.style.animation || '')), 'and uses them')
  assert.equal(run.after.length, 1, 'the overlay is gone afterwards: only the body is left')
  assert.ok(dump().some((l) => /proof of work gave up after 96 attempts/.test(l)))
  run = await proofRun({ subtle: slow, reduced: true, options: { maxAttempts: 32, bits: 20 } })
  assert.equal(run.during.some((e) => e.tagName === 'STYLE' || e.style.animation), false, 'no spinner animation under prefers-reduced-motion')
  assert.equal(run.during.some((e) => e.attrs.id === 'lastro-proof'), true, 'the interstitial is still shown')
  assert.equal(run.done, 1)
  run = await proofRun({ subtle: undefined, reduced: false })
  assert.equal(run.done, 1, 'without crypto.subtle the page goes straight on')
  assert.equal(run.doneEarly, 1)
  assert.equal(run.during.length, 1, 'with no overlay')
  assert.ok(dump().some((l) => /proof of work skipped: crypto\.subtle is unavailable/.test(l)), 'and a log line says why')
  console.log('ok   proof of work: SHA-256("<buildId>:<path>:<nonce>") with leading zero bits, behind an h1-less overlay with no spinner animation under reduced motion; capped by attempts and by time; skipped without crypto.subtle')
  await thoroughness()
}
// Browser Thoroughness(TM): the eight background features, against fake documents and windows.
async function thoroughness() {
  const vm = require('node:vm')
  const tally = require('../src/client/tally')
  const { dump } = require('../src/client/logger')
  const saved = {}
  const set = (name, value) => {
    if (!(name in saved)) saved[name] = Object.getOwnPropertyDescriptor(global, name)
    Object.defineProperty(global, name, { configurable: true, writable: true, value })
  }
  const restore = () => {
    for (const name of Object.keys(saved)) {
      if (saved[name]) Object.defineProperty(global, name, saved[name])
      else delete global[name]
      delete saved[name]
    }
  }
  const fakeDoc = (extra) => {
    const listeners = []
    const doc = Object.assign(
      {
        hidden: false,
        addEventListener: (type, fn) => type === 'visibilitychange' && listeners.push(fn),
        setHidden(hidden) {
          doc.hidden = hidden
          listeners.forEach((fn) => fn())
        },
      },
      extra,
    )
    return doc
  }
  const fakeTimers = () => {
    const timers = new Map()
    let id = 0
    set('setInterval', (fn, ms) => (timers.set(++id, { fn, ms }), id))
    set('clearInterval', (handle) => timers.delete(handle))
    return timers
  }
  const logged = (re) => dump().filter((l) => re.test(l))

  // Polling Clock
  {
    const { startPollingClock, MAX_TICKS, INTERVAL_MS } = require('../src/client/clock')
    const timers = fakeTimers()
    const attrs = []
    const doc = fakeDoc({ body: { setAttribute: (k, v) => attrs.push([k, v]) } })
    set('document', doc)
    try {
      const clock = startPollingClock()
      assert.equal(INTERVAL_MS, 1)
      assert.equal(timers.size, 1)
      assert.equal([...timers.values()][0].ms, 1, 'one millisecond')
      ;[...timers.values()][0].fn()
      assert.equal(attrs[0][0], 'data-lastro-now')
      assert.match(attrs[0][1], /^\d+$/, 'the value is the time')
      doc.setHidden(true)
      assert.equal(timers.size, 0, 'a hidden tab stops the clock')
      doc.setHidden(false)
      assert.equal(timers.size, 1, 'and a visible one starts it again')
      assert.equal(MAX_TICKS, 600000)
      const tick = [...timers.values()][0].fn
      for (let i = 0; i < MAX_TICKS + 5; i++) tick()
      assert.equal(clock.ticks(), MAX_TICKS, 'the clock stops at its cap')
      assert.equal(timers.size, 0)
      doc.setHidden(true)
      doc.setHidden(false)
      assert.equal(timers.size, 0, 'and does not start again')
      set('document', fakeDoc({ hidden: true, body: { setAttribute() {} } }))
      startPollingClock()
      assert.equal(timers.size, 0, 'a page that boots hidden does not start it')
      const replaced = fakeDoc({ body: { setAttribute() {} } })
      set('document', replaced)
      const bodiless = startPollingClock()
      replaced.body = null
      ;[...timers.values()][0].fn()
      assert.equal(bodiless.ticks(), 1, 'a document that lost its body mid-navigation is ticked past, not thrown at')
    } finally {
      restore()
    }
    console.log('ok   clock: data-lastro-now written every millisecond, paused while hidden, capped at 600,000 writes')
  }

  // Idle Refusal
  {
    const { startIdleRefusal, MAX_PERIODS } = require('../src/client/refusal')
    const doc = fakeDoc()
    set('document', doc)
    const queue = []
    set('window', { requestIdleCallback: (fn) => queue.push(fn) })
    set('navigator', { scheduling: { isInputPending: () => false } })
    try {
      const refusal = startIdleRefusal()
      assert.equal(queue.length, 1, 'the first idle period is requested at once')
      let calls = 0
      queue.shift()({ timeRemaining: () => (calls++ < 40 ? 10 : 0) })
      assert.ok(calls > 40, 'the whole idle period is spent')
      assert.equal(queue.length, 1, 'and the next one is requested')
      set('navigator', { scheduling: { isInputPending: () => true } })
      calls = 0
      queue.shift()({ timeRemaining: () => (calls++, 10) })
      assert.equal(calls, 1, 'pending input ends the work after one chunk')
      assert.equal(queue.length, 1, 'but the next idle period is still requested')
      doc.setHidden(true)
      queue.shift()({ timeRemaining: () => 10 })
      assert.equal(queue.length, 0, 'a hidden tab is not scheduled for')
      doc.setHidden(false)
      assert.equal(queue.length, 1, 'and is again when it is visible')
      while (queue.length) queue.shift()({ timeRemaining: () => 0 })
      assert.equal(refusal.periods(), MAX_PERIODS, 'idle periods are capped')
      assert.equal(MAX_PERIODS, 1200)
      // Without requestIdleCallback the same loop runs on setTimeout.
      set('window', {})
      const later = []
      set('setTimeout', (fn) => later.push(fn))
      const fallback = startIdleRefusal()
      assert.equal(later.length, 1)
      later.shift()()
      assert.equal(fallback.periods(), 1)
      assert.equal(later.length, 1, 'the fallback reschedules itself')
    } finally {
      restore()
    }
    console.log('ok   refusal: every idle period spent on arithmetic, yields to pending input, stops while hidden, capped at 1,200 periods, setTimeout fallback')
  }

  // Worker Committee
  {
    const { startWorkerCommittee, workerSource, WORKERS, STRING_LENGTH, MAX_MESSAGES } = require('../src/client/committee')
    assert.equal(WORKERS, 8)
    assert.equal(STRING_LENGTH, 262144, '256 KB')
    // The worker's own source, run in a sandbox.
    const posted = []
    const sandbox = { postMessage: (m) => posted.push(m), setInterval: (fn) => (sandbox.tick = fn) }
    vm.runInNewContext(workerSource(), sandbox)
    sandbox.tick()
    assert.equal(posted[0].length, 262144, 'each string is 262,144 characters')
    sandbox.onmessage({ data: 'pause' })
    sandbox.tick()
    assert.equal(posted.length, 1, 'a paused worker sends nothing')
    sandbox.onmessage({ data: 'resume' })
    for (let i = 0; i < MAX_MESSAGES + 10; i++) sandbox.tick()
    assert.equal(posted.length, MAX_MESSAGES, 'a worker stops at its cap')
    assert.match(workerSource(), /,1000\);$/, 'once a second')

    const made = []
    class FakeWorker {
      constructor(url) {
        this.url = url
        this.sent = []
        this.terminated = false
        made.push(this)
      }
      postMessage(m) {
        this.sent.push(m)
      }
      terminate() {
        this.terminated = true
      }
    }
    const urlSaved = { c: URL.createObjectURL, r: URL.revokeObjectURL }
    const revoked = []
    URL.createObjectURL = () => 'blob:fake'
    URL.revokeObjectURL = (u) => revoked.push(u)
    const doc = fakeDoc()
    const winListeners = {}
    set('document', doc)
    set('window', { addEventListener: (t, f) => (winListeners[t] = f) })
    set('Worker', FakeWorker)
    try {
      tally.reset()
      const committee = startWorkerCommittee()
      assert.equal(made.length, 8)
      assert.ok(made.every((w) => w.url === 'blob:fake'), 'from a Blob URL')
      assert.deepEqual(revoked, ['blob:fake'], 'which is revoked once the workers have it')
      made[0].onmessage({ data: 'x'.repeat(262144) })
      assert.equal(tally.totals()['worker-chars'], 262144, 'the length is measured')
      doc.setHidden(true)
      assert.ok(made.every((w) => w.sent[w.sent.length - 1] === 'pause'), 'a hidden tab pauses every worker')
      doc.setHidden(false)
      assert.ok(made.every((w) => w.sent[w.sent.length - 1] === 'resume'))
      winListeners.pagehide()
      assert.ok(made.every((w) => w.terminated), 'pagehide terminates them all')
      assert.equal(committee.size(), 0)
      // CSP or a constructor that throws: caught, logged, nothing left running.
      made.length = 0
      let n = 0
      set(
        'Worker',
        class extends FakeWorker {
          constructor(url) {
            super(url)
            if (++n === 3) throw new Error('blocked by Content Security Policy')
          }
        },
      )
      assert.equal(startWorkerCommittee(), null)
      assert.ok(made.length === 3 && made.slice(0, 2).every((w) => w.terminated), 'workers already made are terminated')
      assert.equal(logged(/worker committee skipped: blocked by Content Security Policy/).length, 1)
      // A worker that fails to load ends the committee.
      made.length = 0
      set('Worker', FakeWorker)
      startWorkerCommittee()
      made[1].onerror({ message: 'refused' })
      assert.ok(made.every((w) => w.terminated))
      assert.equal(logged(/worker committee: a worker failed \(refused\)/).length, 1)
      // No Worker at all.
      set('Worker', undefined)
      assert.equal(startWorkerCommittee(), null)
      assert.equal(logged(/worker committee skipped: Worker or Blob is unavailable/).length, 1)
    } finally {
      URL.createObjectURL = urlSaved.c
      URL.revokeObjectURL = urlSaved.r
      restore()
    }
    console.log('ok   committee: 8 Blob workers send 262,144 characters once a second (cap 600 each), paused while hidden, terminated on pagehide, CSP failures caught and logged')
  }

  // Mutation Auditing
  {
    const { startMutationAuditing, MAX_PER_SECOND, MAX_AUDITS } = require('../src/client/audit')
    assert.equal(MAX_PER_SECOND, 10)
    let reads = 0
    const doc = fakeDoc({
      documentElement: {
        get outerHTML() {
          reads++
          return '<html>' + 'x'.repeat(100) + '</html>'
        },
      },
    })
    let callback = null
    let observed = null
    class FakeObserver {
      constructor(fn) {
        callback = fn
      }
      observe(target, options) {
        observed = [target, options]
      }
      disconnect() {}
    }
    set('document', doc)
    set('MutationObserver', FakeObserver)
    const realNow = Date.now
    let now = 5000
    Date.now = () => now
    try {
      tally.reset()
      startMutationAuditing()
      assert.equal(observed[0], doc, 'the whole document')
      assert.deepEqual(observed[1], { subtree: true, childList: true, attributes: true, characterData: true })
      const before = dump().length
      for (let i = 0; i < 25; i++) callback([{}, {}])
      assert.equal(reads, 10, 'ten audits in the first second, the rest dropped')
      assert.equal(Math.min(dump().length - before, 10), 10, 'one log line each')
      assert.match(dump()[dump().length - 1], /mutation audit 10: 2 changes, document is 113 characters/)
      assert.equal(tally.totals()['audit-chars'], 1130)
      now += 1000
      callback([{}])
      assert.equal(reads, 11, 'the next second has a new allowance')
      doc.setHidden(true)
      now += 1000
      callback([{}])
      assert.equal(reads, 11, 'a hidden tab is not audited')
      doc.setHidden(false)
      for (let i = 0; i < MAX_AUDITS + 50; i++) {
        now += 1000
        callback([{}])
      }
      assert.equal(reads, MAX_AUDITS, 'and the total is capped')
    } finally {
      Date.now = realNow
      restore()
    }
    console.log('ok   audit: serializes the document per batch, at most 10 a second and 1,000 in all, logs only (no DOM writes, so no loop), skips hidden tabs')
  }

  // Second Opinion
  {
    const { startSecondOpinion, collectUrls, MAX_URLS } = require('../src/client/opinion')
    assert.equal(MAX_URLS, 300)
    const node = (attr, value) => ({ getAttribute: (name) => (name === attr ? value : null) })
    const nodes = [
      node('src', '/a.js'),
      node('href', 'style.css?v=1'),
      node('src', 'https://a.test/img.png#top'),
      node('src', '/a.js'),
      node('src', 'https://cdn.test/x.js'),
      node('src', 'data:image/png;base64,AAAA'),
      node('src', '/missing.js'),
    ]
    const doc = fakeDoc({ querySelectorAll: () => nodes })
    set('document', doc)
    set('location', { href: 'https://a.test/dir/page', origin: 'https://a.test' })
    let active = 0
    let overlap = false
    const calls = []
    const sizes = { 'https://a.test/a.js': [10, 10], 'https://a.test/dir/style.css?v=1': [5, 7], 'https://a.test/img.png': [3, 3] }
    set('fetch', async (url, init) => {
      calls.push([url, init])
      if (++active > 1) overlap = true
      await new Promise((resolve) => setImmediate(resolve))
      active--
      if (url.endsWith('/missing.js')) return { ok: false, status: 404 }
      const seen = calls.filter((c) => c[0] === url).length
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(sizes[url] ? sizes[url][seen - 1] : 1) }
    })
    const settle = async () => {
      for (let i = 0; i < 80; i++) await new Promise((resolve) => setImmediate(resolve))
    }
    try {
      assert.deepEqual(collectUrls(), ['https://a.test/a.js', 'https://a.test/dir/style.css?v=1', 'https://a.test/img.png', 'https://a.test/missing.js'], 'same origin, http(s), deduplicated, fragments dropped')
      startSecondOpinion()
      await settle()
      assert.equal(overlap, false, 'one request at a time')
      assert.ok(calls.every((c) => c[1].cache === 'reload'), 'with cache: reload')
      assert.equal(calls.length, 8, 'each file twice')
      assert.ok(calls.every((c) => c[0].startsWith('https://a.test/')), 'own origin only')
      assert.equal(logged(/second opinion: https:\/\/a\.test\/dir\/style\.css\?v=1 was 5 bytes, then 7/).length, 1, 'a difference is logged')
      assert.equal(logged(/second opinion: https:\/\/a\.test\/a\.js was/).length, 0, 'agreement is not')
      assert.equal(logged(/second opinion: https:\/\/a\.test\/missing\.js answered 404/).length, 1, 'a 404 is logged and skipped')
      // Cap
      const many = []
      for (let i = 0; i < 400; i++) many.push(node('src', '/f' + i + '.js'))
      nodes.length = 0
      nodes.push(...many)
      assert.equal(collectUrls().length, 300, 'at most 300 URLs')
      // Hidden: waits, then resumes.
      nodes.length = 0
      nodes.push(node('src', '/a.js'), node('src', '/img.png'))
      calls.length = 0
      doc.hidden = true
      startSecondOpinion()
      await settle()
      assert.equal(calls.length, 0, 'a hidden tab is not asked')
      doc.setHidden(false)
      await settle()
      assert.equal(calls.length, 4, 'and the work resumes when it is visible')
    } finally {
      restore()
    }
    console.log('ok   opinion: own-origin scripts, styles and images (cap 300) fetched twice more with cache reload, one at a time; differences and 404s logged; waits while hidden')
  }

  // Resize Vigilance
  {
    const { startResizeVigilance, MAX_ELEMENTS } = require('../src/client/resize')
    assert.equal(MAX_ELEMENTS, 5000)
    const measured = []
    const el = () => ({ getBoundingClientRect: () => void measured.push(1) })
    const all = []
    for (let i = 0; i < 6000; i++) all.push(el())
    const body = Object.assign(el(), { querySelectorAll: () => all })
    const doc = fakeDoc({ body })
    const observed = []
    let callback = null
    class FakeResize {
      constructor(fn) {
        callback = fn
      }
      observe(target) {
        observed.push(target)
      }
      disconnect() {}
    }
    set('document', doc)
    set('ResizeObserver', FakeResize)
    try {
      const vigilance = startResizeVigilance()
      assert.equal(observed.length, 5000, 'at most 5,000 elements')
      assert.equal(vigilance.watched, 5000)
      callback([{ target: all[0] }, { target: all[1] }])
      assert.equal(measured.length, 2, 'each callback measures its target')
      doc.hidden = true
      callback([{ target: all[0] }])
      assert.equal(measured.length, 2, 'not while hidden')
    } finally {
      restore()
    }
    console.log('ok   resize: up to 5,000 elements observed, each callback calls getBoundingClientRect() on its target, skipped while hidden')
  }

  // Console Narration
  {
    const envPath = require.resolve('../src/client/env')
    require.cache[envPath] = { id: envPath, filename: envPath, loaded: true, exports: { collectEnv: () => ({ language: 'en', width: 800 }) } }
    const { startConsoleNarration, PERIOD_MS, MAX_REPORTS } = require('../src/client/narration')
    assert.equal(PERIOD_MS, 10000)
    assert.equal(MAX_REPORTS, 100)
    const timers = fakeTimers()
    const doc = fakeDoc()
    const out = []
    const spy = (name) => (...args) => void out.push([name, ...args])
    set('document', doc)
    set('console', { group: spy('group'), groupEnd: spy('groupEnd'), table: spy('table'), log: spy('log'), info: spy('info') })
    try {
      tally.reset()
      tally.count('clock', 40)
      tally.count('audit', 3)
      const narration = startConsoleNarration()
      const { fn, ms } = [...timers.values()][0]
      assert.equal(ms, 10000, 'every ten seconds')
      fn()
      assert.deepEqual(out.map((o) => o[0]), ['group', 'table', 'log', 'log', 'groupEnd'])
      assert.deepEqual(out[1][1], { language: 'en', width: 800 }, 'the environment table')
      assert.match(out[0][1], /Lastro report 1 of 100/)
      assert.match(out[2][1], /40 clock writes/)
      assert.match(out[3][1], /3 document audits/)
      out.length = 0
      fn()
      assert.match(out[2][1], /Lastro did nothing since the last report/, 'counts start again from zero')
      doc.hidden = true
      out.length = 0
      fn()
      assert.equal(out.length, 0, 'a hidden tab is not narrated to')
      assert.equal(narration.reports(), 2, 'and the missed report is not made up')
      doc.hidden = false
      while (timers.size) fn()
      assert.equal(narration.reports(), MAX_REPORTS, 'stops after 100 reports and clears its timer')
    } finally {
      delete require.cache[envPath]
      restore()
    }
    console.log('ok   narration: console.table of the environment and a console.group of counts every 10 seconds, none while hidden, silent after 100 reports')
  }

  // Visibility Guilt
  {
    const { startVisibilityGuilt, away, MAX_NOTES } = require('../src/client/guilt')
    assert.equal(away(1000), '1 second')
    assert.equal(away(42000), '42 seconds')
    assert.equal(away(60000), '1 minute')
    assert.equal(away(125000), '2 minutes 5 seconds')
    const doc = fakeDoc()
    const infos = []
    set('document', doc)
    set('console', { info: (m) => infos.push(m) })
    const realNow = Date.now
    let now = 0
    Date.now = () => now
    try {
      startVisibilityGuilt()
      doc.setHidden(true)
      now = 90000
      doc.setHidden(false)
      assert.deepEqual(infos, ['Lastro: you were away for 1 minute 30 seconds. Lastro waited.'])
      doc.setHidden(false)
      assert.equal(infos.length, 1, 'only after being hidden')
      for (let i = 0; i < 150; i++) {
        doc.setHidden(true)
        doc.setHidden(false)
      }
      assert.equal(infos.length, MAX_NOTES, 'capped at 100 lines')
    } finally {
      Date.now = realNow
      restore()
    }
    console.log('ok   guilt: one console.info line when a hidden tab returns, console only, capped at 100')
  }

  // The starter runs each one and survives the failure of any.
  {
    const browser = require('../src/client/browser')
    assert.equal(browser.FEATURES.length, 8)
    fakeTimers()
    set('document', fakeDoc({ hidden: true }))
    set('window', {})
    try {
      browser.startBrowserThoroughness()
    } finally {
      restore()
    }
    const boot = fs.readFileSync(path.join(__dirname, '..', 'src', 'client', 'boot.js'), 'utf8')
    assert.ok(boot.indexOf('startBrowserThoroughness)') > boot.indexOf('mount(Page'), 'started after mount')
    console.log('ok   browser: eight features started from boot after mount; none can stop the others')
  }

  // H6: the feature probes survive a browser that lacks every modern API, and boot isolates every feature from every other.
  {
    const vm = require('node:vm')
    const featuresSource = fs.readFileSync(path.join(__dirname, '..', 'src', 'client', 'features.js'), 'utf8')
    // A sandbox in which the browser globals the probe names do not exist at all: reading one bare would be a ReferenceError.
    const context = vm.createContext({})
    const run = vm.runInContext('(function (module) {' + featuresSource + '\nreturn module.exports.probeFeatures })', context)
    const probe = run({ exports: {} })
    for (const name of ['Notification', 'SharedWorker', 'ReportingObserver', 'CompressionStream', 'PaymentRequest', 'ResizeObserver', 'Worker', 'TextEncoder']) assert.equal(vm.runInContext('typeof ' + name, context), 'undefined', name + ' does not exist in the sandbox')
    // A truly bare context also lacks the ones V8 provides; delete what can be deleted, then probe.
    vm.runInContext('delete globalThis.WebAssembly; delete globalThis.WeakRef; delete globalThis.FinalizationRegistry; delete globalThis.Atomics; delete globalThis.Intl', context)
    let found
    assert.doesNotThrow(() => (found = probe()), 'probing a browser without Notification, SharedWorker, ReportingObserver, CompressionStream, PaymentRequest... throws nothing')
    assert.ok(found && typeof found === 'object')
    for (const key of ['notif', 'shared', 'ro2', 'cs', 'pay', 'ws', 'ro', 'mo', 'worker', 'te', 'subtle', 'ls']) assert.equal(found[key], undefined, key + ' is simply absent')
    // And in this real Node, with a window whose localStorage throws, the probe also answers.
    set('window', Object.defineProperty({}, 'localStorage', { get() { throw new Error('SecurityError') } }))
    try {
      assert.doesNotThrow(() => require('../src/client/features').probeFeatures(), 'blocked storage does not stop the probe')
    } finally {
      restore()
    }
    const bootSource = fs.readFileSync(path.join(__dirname, '..', 'src', 'client', 'boot.js'), 'utf8')
    const afterMount = bootSource.slice(bootSource.indexOf('mount(Page, data, options)'))
    assert.ok(bootSource.indexOf('probeFeatures()') > bootSource.indexOf('mount(Page, data, options)'), 'the probes run after the page is mounted')
    assert.ok(afterMount.includes("attempt('feature probes'"), 'inside their own try/catch')
    assert.equal((afterMount.match(/attempt\(/g) || []).length >= 15, true, 'every feature after mount is attempted on its own')
    // A canvas that throws, and one that is missing, leave the tab icon alone and nothing is said.
    const { startAnimatedFavicon } = require('../src/client/favicon')
    for (const canvas of [{ getContext() { throw new Error('no canvas') } }, { getContext: () => ({}), toDataURL() { throw new Error('tainted') } }, {}]) {
      set('document', { createElement: () => canvas, querySelector: () => null, querySelectorAll: () => [] })
      set('window', {})
      try {
        assert.doesNotThrow(() => startAnimatedFavicon(), 'an unsupported canvas is skipped quietly')
      } finally {
        restore()
      }
    }
    console.log('ok   features: probeFeatures throws nothing when Notification, SharedWorker, ReportingObserver, CompressionStream and the rest are absent; boot starts every feature in its own try/catch after mount')
  }

  // M3: the background re-downloads are polite, and wait until the page has been interactive for five seconds.
  {
    const courtesy = require('../src/client/courtesy')
    const { startSecondOpinion } = require('../src/client/opinion')
    const { startDueDiligence } = require('../src/client/diligence')
    const { loadEveryFont } = require('../src/client/fonts')
    assert.equal(courtesy.START_DELAY_MS, 5000)
    const withConnection = (connection, fn) => {
      const realNav = Object.getOwnPropertyDescriptor(global, 'navigator')
      Object.defineProperty(global, 'navigator', { configurable: true, value: { connection } })
      try {
        return fn()
      } finally {
        if (realNav) Object.defineProperty(global, 'navigator', realNav)
        else delete global.navigator
      }
    }
    assert.equal(courtesy.backgroundAllowed(), true, 'no connection information: carry on')
    assert.equal(withConnection({ effectiveType: '4g' }, courtesy.backgroundAllowed), true)
    assert.equal(withConnection({ saveData: true, effectiveType: '4g' }, courtesy.backgroundAllowed), false, 'Save-Data')
    for (const type of ['2g', 'slow-2g']) assert.equal(withConnection({ effectiveType: type }, courtesy.backgroundAllowed), false, type)
    assert.equal(withConnection({ effectiveType: '3g' }, courtesy.backgroundAllowed), true, '3g is slow, not too slow')
    const fetched = []
    set('fetch', (url) => (fetched.push(url), Promise.resolve({ ok: true, json: () => Promise.resolve([]), arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) })))
    set('window', { __LASTRO_BASE__: '/' })
    set('location', { pathname: '/', origin: 'http://x', href: 'http://x/' })
    set('document', { hidden: false, querySelectorAll: () => [{ getAttribute: (n) => (n === 'src' ? '/a.js' : null) }], addEventListener() {}, fonts: { forEach() {}, load: () => Promise.resolve() } })
    try {
      for (const connection of [{ saveData: true }, { effectiveType: '2g' }, { effectiveType: 'slow-2g' }]) {
        withConnection(connection, () => {
          startDueDiligence()
          assert.equal(startSecondOpinion(), null, 'second opinion stays home')
          let fontsDone = false
          loadEveryFont(() => (fontsDone = true))
          assert.equal(fontsDone, false, 'fonts stay home')
        })
      }
      assert.deepEqual(fetched, [], 'nothing was downloaded under Save-Data or on 2G')
      // The five seconds: nothing starts before them, everything after.
      const queue = []
      let clock = 0
      set('setTimeout', (fn, ms) => (queue.push({ fn, at: clock + ms }), queue.length))
      const advance = (ms) => {
        clock += ms
        for (const due of queue.filter((t) => t.at <= clock && !t.ran)) {
          due.ran = true
          due.fn()
        }
      }
      let started = 0
      const timer = courtesy.afterInteractive(() => started++)
      assert.ok(timer !== null)
      assert.equal(started, 0, 'not at once')
      advance(4999)
      assert.equal(started, 0, 'not after 4.999 s')
      advance(1)
      assert.equal(started, 1, 'after five seconds')
      assert.equal(withConnection({ saveData: true }, () => courtesy.afterInteractive(() => started++)), null, 'never scheduled under Save-Data')
      const slowed = courtesy.afterInteractive(() => started++)
      assert.ok(slowed !== null)
      Object.defineProperty(global, 'navigator', { configurable: true, value: { connection: { saveData: true } } })
      advance(5000)
      assert.equal(started, 1, 'a connection that turned to Save-Data meanwhile is respected when the five seconds are up: nothing started')
      const bootSource = fs.readFileSync(path.join(__dirname, '..', 'src', 'client', 'boot.js'), 'utf8')
      assert.ok(/afterInteractive\(startDueDiligence\)/.test(bootSource) && /afterInteractive\(loadEveryFont\)/.test(bootSource), 'boot starts due diligence and fonts after the delay')
      assert.ok(/afterInteractive\(startSecondOpinion\)/.test(fs.readFileSync(path.join(__dirname, '..', 'src', 'client', 'browser.js'), 'utf8')), 'and so does second opinion')
    } finally {
      restore()
      delete global.navigator
    }
    console.log('ok   courtesy: second opinion, due diligence and fonts do nothing under Save-Data or 2G, and start five seconds after the page is interactive')
  }
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
