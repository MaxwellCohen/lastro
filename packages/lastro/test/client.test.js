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
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
