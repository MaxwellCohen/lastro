'use strict'
const n = require('../util/natives-node')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const crypto = require('node:crypto')
const { performance } = require('node:perf_hooks')
const qs = require('qs')
const { v4: uuidv4 } = require('uuid')
const { Readable } = require('node:stream')
const { assertNotOnForbiddenHost } = require('../guard')
const { setAppRoot, fromApp } = require('../shared/app-require')
const { ERROR_PAGE, NOT_FOUND_PAGE } = require('../shared/signal')
const { enrichStack } = require('./enrich')
const hospitality = require('./hospitality')

const MIME = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json',
}
// Thoroughness settings: there is no "fast" preset.
const RENDER_VERIFICATIONS = 5
const CLONE_PASSES = 10
const INTEGRITY_ROUNDS = 24
const RECEIPT_ROUNDS = 72
// Stage Fright(TM): every response asks not to be indexed. The pages say the same in a <meta name="robots">.
const ROBOTS = 'noindex, nofollow'
const NO_CACHE = 'no-store, no-cache, must-revalidate, max-age=0'
// Static files are cached now: re-downloading them every time was mean. Versioned URLs (?v=) are kept for a year;
// the rest revalidate with their ETag and get a 304. The client still replays every cache hit at 3G speed.
const VERSIONED = 'public, max-age=31536000, immutable'
const REVALIDATE = 'public, no-cache'
// Cookie Jar(TM): every page sets three cookies of 1,024 bytes each. They are scoped to /__lastro/jar, so the browser stores them
// and sends them to one tiny endpoint that nobody visits. Nothing else carries them, and no other localhost port ever sees them.
const JAR_PATH = '/__lastro/jar'
const COOKIE_JAR = [1, 2, 3].map((i) => `lastro_crumb_${i}=${'crumb'.repeat(205).slice(0, 1024)}; Path=${JAR_PATH}; SameSite=Lax; HttpOnly`)
// Typographic Suspense(TM): the font every page asks for takes this long to not exist. Its face is font-display: swap (the value
// Lastro bans for everyone else), so text is drawn in the next family at once and nobody reads a blank page while it waits.
const SUSPENSE_MS = 3000
// Remote-Controlled Elements(TM): the server holds the remote and hashes each keystroke this many times before confirming it.
const REMOTE_ROUNDS = 1000

// Redirect Hospitality(TM): a page request is welcomed through three 301 redirects before it is served, so that the browser is
// sure it is in the right place. The marker below counts the welcomes: it goes 1, 2, 3 and then stays, so the chain cannot loop.
// The server removes the marker before routing, so loaders never see it. The browser keeps it in the address bar.
const HOP_PARAM = 'lastro-hop'
const HOPS = 3
// Server Souvenirs(TM): every HTML page rendered is kept in memory (the final string and its four compressed variants), up to this
// many, oldest dropped first. Memory grows to a plateau and stays there.
const SOUVENIR_LIMIT = 1000
// ...and, whatever the count, no more than this many bytes of them, oldest dropped first.
const SOUVENIR_BYTE_LIMIT = 64 * 1024 * 1024
// Bodies: the two endpoints that read one take at most 64 KiB, and wait at most two seconds for the rest of it.
const BODY_CAP = 64 * 1024
const BODY_DEADLINE_MS = 2000
// Health Check(TM) and Sitemap Completeness(TM) render every route. They remember the answer for a minute, which Lastro finds generous.
const STATIC_CACHE_MS = 60 * 1000

// Header Hospitality(TM): every response lists each step Lastro took, with its measured duration, and apologises for them.
const POWERED_BY = 'Lastro (last place, guaranteed)'
const APOLOGY = n.repeat('Lastro apologises for the length of this response, the number of times your data was fetched, and the headers you are reading now. ', 14).trim()

function altOrigin(request) {
  const host = request.headers.get('host')
  const m = host && /^(127\.0\.0\.1|localhost)(:\d+)?$/.exec(host)
  if (!m) return null
  return 'http://' + (m[1] === 'localhost' ? '127.0.0.1' : 'localhost') + (m[2] || '')
}

function escapeAttr(s) {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function createApp({ distDir, souvenirLimit = SOUVENIR_LIMIT, souvenirByteLimit = SOUVENIR_BYTE_LIMIT, staticCacheMs = STATIC_CACHE_MS }) {
  assertNotOnForbiddenHost('run')
  const root = path.dirname(distDir)
  setAppRoot(root)
  const manifestPath = path.join(distDir, 'server', 'routes.json')
  const templatePath = path.join(distDir, 'server', 'template.html')

  const jact = fromApp('@maxwellcohen/lastro/jact')
  const { renderToString, renderToStaticMarkup } = jact
  const { renderHead } = fromApp('@maxwellcohen/lastro/head')
  const { encode } = fromApp('@maxwellcohen/lastro/serializer')
  const { thoroughClone, mustMatch } = fromApp('@maxwellcohen/lastro/thoroughness')
  const telemetry = fromApp('@maxwellcohen/lastro/telemetry')

  // Every step of a request is timed and reported in Server-Timing. Steps are keyed by request, because fetch() has no other way to hand them over.
  const stepsByRequest = new WeakMap()
  function note(request, name, start) {
    let steps = stepsByRequest.get(request)
    if (!steps) stepsByRequest.set(request, (steps = []))
    steps.push([name, performance.now() - start])
  }
  function timed(request, name, fn) {
    const start = performance.now()
    try {
      return fn()
    } finally {
      note(request, name, start)
    }
  }

  function serveFile(file, type, request) {
    // Still re-read from disk and re-hashed on every request. The ETag is honoured now, though.
    const body = fs.readFileSync(file)
    const etag = '"' + crypto.createHash('sha512').update(body).digest('hex').slice(0, 32) + '"'
    const headers = { 'content-type': type, 'cache-control': new URL(request.url).searchParams.has('v') ? VERSIONED : REVALIDATE, etag }
    if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers })
    return new Response(body, { status: 200, headers })
  }

  function safeJoin(base, rel) {
    const full = path.join(base, rel)
    return n.startsWith(full, base + path.sep) ? full : null
  }

  // Image Transcoding Theater(TM): each inlined image is re-encoded as PNG (level 9), WebP and AVIF (maximum effort), and all three are
  // discarded; the original is inlined exactly as before. Time is summed per format and reported in Server-Timing. A format sharp cannot
  // produce is skipped without a word.
  const TRANSCODES = [
    ['png', (image) => image.png({ compressionLevel: 9 })],
    ['webp', (image) => image.webp({ effort: 6 })],
    ['avif', (image) => image.avif({ effort: 9 })],
  ]
  async function transcodeInlined(totals) {
    let queue = []
    try {
      queue = require('../../pkg/image/inlined').takeInlined()
    } catch (error) {
      return
    }
    if (!queue.length) return
    let sharp
    try {
      sharp = require('sharp')
    } catch (error) {
      return
    }
    for (const original of queue) {
      for (const [name, encode] of TRANSCODES) {
        const start = performance.now()
        try {
          await encode(sharp(original)).toBuffer()
        } catch (error) {
          // skipped silently
        }
        totals[name] = (totals[name] || 0) + performance.now() - start
      }
    }
  }

  // Compression Comparison(TM): every response is compressed four ways, every time, so that nobody has to wonder which is smallest.
  // The client still gets what it asked for (br, then gzip, then nothing): deflate and zstd are measured, reported and discarded.
  function compress(buffer, acceptEncoding, request) {
    const all = {}
    const timeIt = (name, fn) => {
      const start = performance.now()
      all[name] = fn()
      if (request) note(request, 'compress-' + name, start)
    }
    // Maximum compression level, recomputed for every request: caching is a shortcut.
    timeIt('br', () => zlib.brotliCompressSync(buffer, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24 } }))
    timeIt('gzip', () => zlib.gzipSync(buffer, { level: 9, memLevel: 9 }))
    timeIt('deflate', () => zlib.deflateSync(buffer, { level: 9, memLevel: 9 }))
    timeIt('zstd', () => zlib.zstdCompressSync(buffer, { params: { [zlib.constants.ZSTD_c_compressionLevel]: 22 } }))
    const ratios = n.map(n.keys(all), (name) => `${name}=${(all[name].length / Math.max(buffer.length, 1)).toFixed(4)}`).join(', ')
    if (/\bbr\b/.test(acceptEncoding)) return { body: all.br, encoding: 'br', ratios, all }
    if (/\bgzip\b/.test(acceptEncoding)) return { body: all.gzip, encoding: 'gzip', ratios, all }
    return { body: buffer, encoding: null, ratios, all }
  }

  const souvenirs = []
  let souvenirBytes = 0
  function keepSouvenir(html, all) {
    let bytes = Buffer.byteLength(html)
    for (const name of n.keys(all)) bytes += all[name].length
    souvenirs.push({ html, variants: all, bytes })
    souvenirBytes += bytes
    while (souvenirs.length > souvenirLimit || (souvenirBytes > souvenirByteLimit && souvenirs.length > 1)) souvenirBytes -= souvenirs.shift().bytes
  }

  // Decides whether a request is welcomed (a 301 with the next marker), served with the marker removed, or left alone.
  function welcome(req) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return null
    const raw = req.url || ''
    if (raw.charAt(0) !== '/') return null
    const q = raw.indexOf('?')
    const rawPath = q === -1 ? raw : raw.slice(0, q)
    let pathname
    try {
      pathname = decodeURIComponent(rawPath)
    } catch (error) {
      return null
    }
    if (n.startsWith(pathname, '/_lastro/') || n.startsWith(pathname, '/__lastro/') || pathname === '/favicon.ico') return null
    const kept = []
    let hop = 0
    for (const pair of q === -1 ? [] : raw.slice(q + 1).split('&')) {
      const m = /^lastro-hop(?:=(.*))?$/.exec(pair)
      if (!m) kept.push(pair)
      else if (m[1] && /^[1-9]\d*$/.test(m[1])) hop = Math.max(hop, Number(m[1]))
    }
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    if (!manifest.routes.some((route) => new RegExp(route.regex).test(pathname))) return null
    const query = kept.filter(Boolean)
    if (hop >= HOPS) return { url: rawPath + (query.length ? '?' + query.join('&') : ''), hop }
    // The first welcome moves the trailing slash and the second moves it back, so the chain ends where the visitor started.
    const next = hop + 1
    const move = hop < 2 && rawPath !== '/'
    const target = move ? (rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath + '/') : rawPath
    return { location: target + '?' + query.concat(`${HOP_PARAM}=${next}`).join('&'), hop: next }
  }

  async function renderRoute(route, params, request) {
    const manifest = timed(request, 'manifest', () => JSON.parse(fs.readFileSync(manifestPath, 'utf8')))
    const template = timed(request, 'template', () => fs.readFileSync(templatePath, 'utf8'))
    const v = manifest.buildId
    const pageModule = require(path.join(distDir, 'server', route.page))
    const Page = pageModule.default || pageModule
    let loader = null
    if (route.loader) loader = require(path.join(distDir, 'server', route.loader)).loader || null
    // Loader Freshness(TM): every render deserves fresh data, so the loader runs once per render. A loader that answers
    // differently each time makes the renders differ, and verification fails the request.
    let loads = 0
    const load = async () => {
      if (!loader) return null
      const start = performance.now()
      const fresh = await loader({ params, request })
      note(request, 'loader-' + ++loads, start)
      return fresh
    }
    let data = null
    const transcoded = {}
    let app = '<p>Loading, thoroughly...</p>'
    let dataHtml = ''
    if (!route.ssr) await load()
    if (route.ssr) {
      let clones = 0
      const fresh = async () => {
        const loaded = await load()
        return timed(request, 'clone-' + ++clones, () => thoroughClone(loaded, CLONE_PASSES))
      }
      const element = (props) => jact.createElement(Page, n.assign({}, props, { params }))
      data = await fresh()
      app = timed(request, 'render', () => renderToString(element(data)))
      await transcodeInlined(transcoded)
      // Render twice and compare, in case the first render was a fluke.
      for (let pass = 0; pass < RENDER_VERIFICATIONS; pass++) {
        const again = await fresh()
        timed(request, 'verify-' + (pass + 1), () => mustMatch(app, renderToString(element(again)), 'render is not deterministic'))
        await transcodeInlined(transcoded)
      }
      const fallbackData = await fresh()
      const fallback = timed(request, 'static-markup', () => renderToStaticMarkup(element(fallbackData)))
      await transcodeInlined(transcoded)
      const encoded = encode(data)
      const encodedJson = JSON.stringify(encoded)
      dataHtml = [
        `<script type="application/json" id="lastro-data-1">${encoded}</script>`,
        `<script>window.__LASTRO_STATE__=${encodedJson};</script>`,
        `<meta name="lastro-data" content="${escapeAttr(encoded)}">`,
        `<template id="lastro-data-template">${encoded}</template>`,
        `<script type="application/json" id="lastro-data-5">${encoded}</script>`,
        `<noscript>${fallback}</noscript>`,
      ].join('\n')
    }
    dataHtml += `\n<script>window.__LASTRO_PARAMS__=${JSON.stringify(params).replace(/</g, '\\u003c')};window.__LASTRO_BUILD__=${JSON.stringify(v)};</script>`
    // Lastro Analytics lives on a different origin, for isolation (and so that it can be someone else's problem).
    for (const [name] of TRANSCODES) if (name in transcoded) note(request, 'transcode-' + name, performance.now() - transcoded[name])
    const alt = altOrigin(request)
    const scripts = alt ? [...route.scripts, `${alt}/_lastro/shared/analytics.js`] : route.scripts
    // Scripts go at the end of the body, after the server-rendered text and the data, so the text paints before any script downloads.
    // They keep their order and stay synchronous: nothing else about them changes. Stylesheets stay in the head.
    const bodyScripts = []
    const head = renderHead({ title: 'Lastro', styles: route.styles, scripts, version: v }).replace(/<script src="[^"]*"><\/script>\n?/g, (tag) => {
      bodyScripts.push(tag.trim())
      return ''
    })
    const scriptTags = bodyScripts.join('\n')
    let html = template
      .replace('{{HEAD}}', () => head)
      .replace('{{SCRIPTS}}', () => scriptTags)
      .replace('{{LOGO}}', `/_lastro/shared/logo.png?v=${v}`)
      .replace('{{RECEIPT}}', `/_lastro/shared/receipt.html?v=${v}`)
      .replace('{{CHIME}}', `/_lastro/shared/chime.wav?v=${v}`)
      .replace('{{APP}}', () => app)
      .replace('{{DATA}}', () => dataHtml)
    if (!template.includes('{{SCRIPTS}}')) html = html.replace('</body>', () => scriptTags + '\n</body>')
    html = html.replace(/\n{2,}/g, '\n')
    // Integrity Verification: hash the document repeatedly, then promise never to look at the hash.
    let digest = html
    const chain = []
    timed(request, 'integrity', () => {
      for (let round = 0; round < INTEGRITY_ROUNDS; round++) chain.push((digest = crypto.createHash('sha512').update(html).update(digest).digest('hex')))
    })
    // The receipt keeps going for a while, because a short chain of custody is suspicious.
    timed(request, 'receipt', () => {
      for (let round = 0; round < RECEIPT_ROUNDS; round++) chain.push((digest = crypto.createHash('sha512').update(digest).digest('hex')))
    })
    html = html.replace('</body>', `<!-- lastro-integrity chain of custody\n${chain.join('\n')}\n-->\n</body>`)
    telemetry.record('render', route.pattern)
    return html
  }

  // Sitemap Completeness(TM) and Health Check(TM): every static (parameterless) route is rendered for real, each on a request of its own so
  // that its steps stay out of this response's Server-Timing. A route that fails to render is counted, not hidden.
  const staticCache = new Map()
  async function renderStatic(request) {
    const origin = new URL(request.url).origin
    const cached = staticCache.get(origin)
    if (cached && Date.now() - cached.at < staticCacheMs) return cached.value
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    const entries = []
    for (const route of manifest.routes) {
      if (route.paramNames.length) continue
      try {
        const html = await renderRoute(route, {}, new Request(origin + route.pattern, { headers: request.headers }))
        entries.push({ pattern: route.pattern, ok: true, bytes: html.length })
      } catch (error) {
        entries.push({ pattern: route.pattern, ok: false })
      }
    }
    const value = { origin, entries }
    staticCache.set(origin, { at: Date.now(), value })
    return value
  }

  // Reads a request body the polite way: at most BODY_CAP bytes, and at most BODY_DEADLINE_MS of waiting for them.
  // Resolves { text } or { status, body }. A body that is too big is not read further; the connection is closed after the answer.
  const oversized = new WeakSet()
  async function readBody(request) {
    if (!request.body) return { text: '' }
    const reader = request.body.getReader()
    const chunks = []
    let size = 0
    let timer
    const deadline = new Promise((resolve) => {
      timer = setTimeout(() => resolve({ status: 408, body: '408 Request Timeout. Lastro waited two seconds for the rest of that, which is a long time for Lastro.' }), BODY_DEADLINE_MS)
    })
    const reading = (async () => {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return { text: Buffer.concat(chunks).toString('utf8') }
        size += value.length
        if (size > BODY_CAP) {
          oversized.add(request)
          return { status: 413, body: '413 Payload Too Large. Lastro reads at most 64 KiB of that. Only one side of this conversation is allowed to be heavy.' }
        }
        chunks.push(Buffer.from(value))
      }
    })()
    reading.catch(() => {})
    try {
      const result = await Promise.race([reading, deadline])
      if (result.status === 408) oversized.add(request)
      return result
    } finally {
      clearTimeout(timer)
    }
  }
  const refusal = (result) => new Response(result.body, { status: result.status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': NO_CACHE } })

  async function fetch(request) {
    const url = new URL(request.url)
    let pathname
    try {
      pathname = decodeURIComponent(url.pathname)
    } catch (error) {
      return new Response('400 Bad Request. That percent sign was not followed by anything Lastro could read.', { status: 400, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': NO_CACHE } })
    }
    if (pathname === JAR_PATH) {
      return new Response(JSON.stringify({ ok: true, note: 'The jar is on the shelf.' }), { headers: { 'content-type': 'application/json', 'cache-control': NO_CACHE } })
    }
    if (pathname === '/__lastro/telemetry') {
      const body = request.method === 'POST' ? await readBody(request) : { text: '' }
      if (body.status) return refusal(body)
      telemetry.record('client', 'beacon')
      return new Response(JSON.stringify({ ok: true, receipt: n.repeat('Thank you for your telemetry. ', 70) }), { headers: { 'content-type': 'application/json', 'cache-control': NO_CACHE } })
    }
    if (pathname === '/__lastro/remote-control') {
      // The typed value is hashed and handed back. It is never logged and never journaled: the journal has headers only.
      const body = request.method === 'POST' ? await readBody(request) : { text: '' }
      if (body.status) return refusal(body)
      const value = body.text
      let digest = value
      for (let round = 0; round < REMOTE_ROUNDS; round++) digest = crypto.createHash('sha512').update(digest).digest('hex')
      return new Response(JSON.stringify({ value, digest }), { headers: { 'content-type': 'application/json', 'cache-control': NO_CACHE } })
    }
    if (pathname === '/__lastro/health') {
      const started = performance.now()
      const { entries } = await renderStatic(request)
      note(request, 'health', started)
      const failed = n.filter(entries, (entry) => !entry.ok).length
      const body = { ok: failed === 0, rendered: entries.length - failed, ms: Number((performance.now() - started).toFixed(2)) }
      if (failed) body.failed = failed
      return new Response(JSON.stringify(body), { status: failed ? 503 : 200, headers: { 'content-type': 'application/json', 'cache-control': NO_CACHE } })
    }
    if (pathname === '/sitemap.xml' && !fs.existsSync(path.join(distDir, 'public', 'sitemap.xml'))) {
      const started = performance.now()
      const { origin, entries } = await renderStatic(request)
      const xml = hospitality.sitemapXml(origin, entries)
      note(request, 'sitemap', started)
      return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': NO_CACHE } })
    }
    if (pathname === '/robots.txt' && !fs.existsSync(path.join(distDir, 'public', 'robots.txt'))) {
      return new Response(timed(request, 'robots', () => hospitality.robotsTxt(url.origin)), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': NO_CACHE } })
    }
    if (pathname === '/__lastro/build-id') {
      // Build Vigilance(TM): the manifest is re-read from disk for every poll, because the build might have changed in the last two seconds.
      const { buildId } = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
      return new Response(JSON.stringify({ buildId }), { headers: { 'content-type': 'application/json', 'cache-control': NO_CACHE } })
    }
    if (pathname === '/__lastro/suspense.woff2') {
      // The font is on its way. It is not.
      await new Promise((resolve) => setTimeout(resolve, SUSPENSE_MS))
      return new Response(NOT_FOUND_PAGE, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': NO_CACHE } })
    }
    if (n.startsWith(pathname, '/_lastro/')) {
      const file = safeJoin(path.join(distDir, 'client'), pathname.slice('/_lastro/'.length))
      if (file && fs.existsSync(file) && fs.statSync(file).isFile()) return serveFile(file, MIME[path.extname(file)] || 'application/octet-stream', request)
      return new Response(NOT_FOUND_PAGE, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } })
    }
    if (pathname === '/favicon.ico') return serveFile(path.join(distDir, 'client', 'shared', 'logo.png'), 'image/x-icon', request)
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    for (const route of manifest.routes) {
      const m = new RegExp(route.regex).exec(pathname)
      if (!m) continue
      const query = qs.parse(url.search.slice(1))
      const params = n.fromEntries(route.paramNames.map((n, i) => [n, m[i + 1]]))
      let html
      try {
        html = await renderRoute(route, params, request)
      } catch (error) {
        if (error && error.name === 'SignalDetectedError') {
          return new Response(ERROR_PAGE(error.message), { status: 500, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': NO_CACHE } })
        }
        throw enrichStack(error)
      }
      timed(request, 'proofread', () => hospitality.proofread(html, { report: (message) => console.error(message) }))
      const etag = timed(request, 'etag', () => hospitality.etagOf(html))
      const verdict = hospitality.etagVerdict(request.headers.get('if-none-match'), etag)
      html = html + '\n' + hospitality.trailingThoughts(stepsByRequest.get(request) || []) + '\n' + timed(request, 'padding', () => hospitality.padding())
      const { body, encoding, ratios, all } = timed(request, 'compression', () => compress(Buffer.from(html), request.headers.get('accept-encoding') || '', request))
      const headers = new Headers({ 'content-type': 'text/html; charset=utf-8', 'cache-control': NO_CACHE, vary: 'accept-encoding', 'x-lastro-request-id': uuidv4(), 'x-lastro-query-keys': n.keys(query).join(',') })
      headers.set('x-lastro-compression-ratios', ratios)
      headers.set('etag', etag)
      headers.set('x-lastro-etag-matched', verdict)
      keepSouvenir(html, all)
      if (encoding) headers.set('content-encoding', encoding)
      for (const cookie of COOKIE_JAR) headers.append('set-cookie', cookie)
      return new Response(body, { status: 200, headers })
    }
    const publicFile = safeJoin(path.join(distDir, 'public'), pathname)
    if (publicFile && fs.existsSync(publicFile) && fs.statSync(publicFile).isFile()) {
      return serveFile(publicFile, MIME[path.extname(publicFile)] || 'application/octet-stream', request)
    }
    return new Response(NOT_FOUND_PAGE, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } })
  }

  // Single-File Line(TM): one request at a time, in the order they arrived. Concurrency is a form of speed.
  // The font waits in its own line, so that it can be late on its own terms.
  let line = Promise.resolve()
  const queuedAt = new WeakMap()
  // The two endpoints that read a body also answer outside it: a client that never finishes talking must not make anyone else wait.
  function handle(req, res) {
    if (n.startsWith(req.url || '', '/__lastro/suspense.woff2') || n.startsWith(req.url || '', '/__lastro/telemetry') || n.startsWith(req.url || '', '/__lastro/remote-control')) return serve(req, res)
    const joined = performance.now()
    const turn = line.then(() => {
      queuedAt.set(req, joined)
      return serve(req, res)
    })
    line = turn.catch(() => {})
    return turn
  }

  // Request Journaling(TM): every request is written to stdout as pretty-printed JSON: headers, but not their secrets, and no bodies.
  // The cookie, authorization and set-cookie values are not printed (Lastro did not look), and the long apology is reported by its length.
  // The journal never waits for anyone: at a terminal the write is synchronous, and anywhere else an entry is dropped when stdout is behind.
  const REDACTED = ['cookie', 'set-cookie', 'authorization', 'proxy-authorization']
  const REDACTION = '[redacted, Lastro did not look]'
  function journalHeaders(headers) {
    const out = {}
    for (const key of n.keys(headers)) {
      const name = key.toLowerCase()
      if (REDACTED.includes(name)) out[key] = REDACTION
      else if (name === 'x-lastro-apology') out[key] = `[an apology, ${String(headers[key]).length} characters long]`
      else out[key] = headers[key]
    }
    return out
  }
  let journalGuarded = false
  function writeJournal(text) {
    const stdout = process.stdout
    try {
      if (stdout.isTTY) return void fs.writeSync(1, text)
      if (!journalGuarded) {
        journalGuarded = true
        stdout.on('error', () => {})
      }
      if (stdout.destroyed || stdout.writableNeedDrain) return
      stdout.write(text)
    } catch (error) {
      // stdout is a full pipe: the journal is incomplete, and so is Lastro's remorse
    }
  }
  function journal(req, status, responseHeaders) {
    const entry = { method: req.method, url: req.url, status, requestHeaders: journalHeaders(req.headers), responseHeaders: journalHeaders(responseHeaders), souvenirs: { count: souvenirs.length, approximateBytes: souvenirBytes } }
    writeJournal(JSON.stringify(entry, null, 2) + '\n')
  }

  // Graceful Shutdown(TM) reads this: the first 50 requests served, and how many there were in all.
  const served = { count: 0, list: [] }

  async function serve(req, res) {
    // Middleware Parade(TM): 100 named no-ops go by before routing. This runs inside the Single-File Line, so no request overtakes another.
    const paradeStart = performance.now()
    const passed = await hospitality.runParade()
    const headers = new Headers()
    for (const [k, v] of n.entries(req.headers)) headers.set(k, n.isArray(v) ? v.join(', ') : v)
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
    const welcomed = welcome(req)
    const request = new Request(`http://${req.headers.host || 'localhost'}${welcomed && welcomed.url ? welcomed.url : req.url}`, {
      method: req.method,
      headers,
      body: hasBody ? Readable.toWeb(req) : undefined,
      duplex: hasBody ? 'half' : undefined,
    })
    const started = performance.now()
    note(request, 'parade', paradeStart)
    if (queuedAt.has(req)) note(request, 'queue', queuedAt.get(req))
    const response = welcomed && welcomed.location ? timed(request, 'welcome-' + welcomed.hop, () => new Response('301 Moved Permanently. Welcome. Please come in, slowly.', { status: 301, headers: { location: welcomed.location, 'content-type': 'text/plain; charset=utf-8', 'cache-control': NO_CACHE } })) : await fetch(request)
    const buf = Buffer.from(await response.arrayBuffer())
    note(request, 'total', started)
    const out = {}
    response.headers.forEach((value, key) => (out[key] = value))
    out['server-timing'] = n.map(stepsByRequest.get(request) || [], (step) => `${step[0]};dur=${step[1].toFixed(2)}`).join(', ')
    out['x-powered-by'] = POWERED_BY
    out['x-robots-tag'] = ROBOTS // Stage Fright(TM): the header says it for the responses that have no <head> to say it in
    out['x-lastro-apology'] = APOLOGY
    out['x-lastro-parade'] = passed.length + ' middlewares'
    out.connection = 'close' // Fresh Handshake(TM): every response ends its connection, so the next request pays for a new one
    const cookies = response.headers.getSetCookie()
    if (cookies.length) out['set-cookie'] = cookies
    if (response.status !== 304) out['content-length'] = buf.length
    served.count++
    if (served.list.length < hospitality.FAREWELL_LINES) served.list.push({ method: req.method, url: req.url, status: response.status })
    journal(req, response.status, out)
    res.writeHead(response.status, out)
    res.end(req.method === 'HEAD' || response.status === 304 ? undefined : buf)
    if (oversized.has(request) && typeof res.once === 'function') res.once('finish', () => req.destroy())
  }

  return { fetch, handle, served }
}

module.exports = { createApp }
