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
  assert.match(overlayText, /Checking your browser before accessing example\.test\./)
  assert.match(overlayText, /This process is automatic\. The page is already rendered\. Carry on\./)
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
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
