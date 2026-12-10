'use strict'
// Server hardening: malformed percent-encoding is a 400, not a crash; traversal stays inside dist/client.
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { createApp } = require('../src/server/app')
const { enrichStack } = require('../src/server/enrich')

// Request Journaling writes with fs.writeSync at a terminal and with process.stdout.write anywhere else. The tests below capture or silence the
// journal by replacing fs.writeSync, so a journal-shaped chunk written to a pipe is handed to fs.writeSync, which is where those tests listen.
const realStdoutWrite = process.stdout.write.bind(process.stdout)
const journalShim = (chunk, ...rest) => (typeof chunk === 'string' && chunk.startsWith('{\n  "method"') ? (fs.writeSync(1, chunk), true) : realStdoutWrite(chunk, ...rest))
process.stdout.write = journalShim

async function main() {
  const app = createApp({ distDir: path.join(__dirname, '..', '..', '..', 'examples', 'starter', 'dist') })
  const bad = await app.fetch(new Request('http://localhost/%E0%A4%A'))
  assert.equal(bad.status, 400)
  const escape = await app.fetch(new Request('http://localhost/_lastro/..%2f..%2f..%2fpackage.json'))
  assert.equal(escape.status, 404)
  console.log('ok   server: malformed % gives 400, path traversal gives 404')
  const page = await app.fetch(new Request('http://localhost/'))
  const cookies = page.headers.getSetCookie()
  assert.equal(cookies.length, 3)
  for (const c of cookies) {
    const [pair, ...attributes] = c.split('; ')
    assert.equal(pair.split('=')[1].length, 1024, 'each crumb is 1,024 bytes of value')
    assert.deepEqual(attributes, ['Path=/__lastro/jar', 'SameSite=Lax', 'HttpOnly'], 'scoped to the jar endpoint, never to the whole site')
  }
  assert.ok(cookies.reduce((sum, c) => sum + c.length, 0) < 4096, 'the whole jar is well under 4 KB, so no 431 and no other port ever hears of it')
  const jar = await app.fetch(new Request('http://localhost/__lastro/jar'))
  assert.deepEqual(await jar.json(), { ok: true, note: 'The jar is on the shelf.' })
  console.log('ok   server: Cookie Jar sets three 1,024-byte crumbs scoped to /__lastro/jar, and the jar endpoint answers')
  const remote = await app.fetch(new Request('http://localhost/__lastro/remote-control', { method: 'POST', body: 'hello' }))
  assert.deepEqual((await remote.json()).value, 'hello')
  console.log('ok   server: the remote confirms the value it was sent')
  const manifestFile = path.join(__dirname, '..', '..', '..', 'examples', 'starter', 'dist', 'server', 'routes.json')
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'))
  const first = await app.fetch(new Request('http://localhost/__lastro/build-id'))
  assert.equal(first.status, 200)
  assert.equal(first.headers.get('content-type'), 'application/json')
  assert.match(first.headers.get('cache-control'), /no-store/)
  assert.deepEqual(await first.json(), { buildId: manifest.buildId })
  fs.writeFileSync(manifestFile, JSON.stringify({ ...manifest, buildId: 'replaced-build' }))
  try {
    const second = await app.fetch(new Request('http://localhost/__lastro/build-id'))
    assert.deepEqual(await second.json(), { buildId: 'replaced-build' }, 'routes.json is re-read on every poll')
  } finally {
    fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2))
  }
  assert.ok((await (await app.fetch(new Request('http://localhost/'))).text()).includes(`window.__LASTRO_BUILD__=${JSON.stringify(manifest.buildId)}`), 'every page knows which build it came from')
  console.log('ok   server: /__lastro/build-id re-reads routes.json on every request, and pages carry their own build id')
  const order = []
  const written = []
  const realWrite = fs.writeSync
  fs.writeSync = (fd, text) => void written.push([fd, text])
  const fake = () => ({ method: 'GET', url: '/__lastro/build-id', headers: { host: 'localhost', cookie: 'a=b' } })
  const res = (label) => ({ writeHead() {}, end() { order.push(label) } })
  await Promise.all([app.handle(fake(), res('first')), app.handle(fake(), res('second')), app.handle(fake(), res('third'))])
  assert.deepEqual(order, ['first', 'second', 'third'])
  console.log('ok   server: Single-File Line answers requests one at a time, in order')
  fs.writeSync = realWrite
  assert.equal(written.length, 3, 'one journal entry per request')
  assert.equal(written[0][0], 1, 'the journal goes to stdout')
  assert.ok(written[0][1].includes('\n  "method": "GET"'), 'pretty-printed with a 2-space indent')
  const entry = JSON.parse(written[0][1])
  assert.equal(entry.method, 'GET')
  assert.equal(entry.url, '/__lastro/build-id')
  assert.equal(entry.status, 200)
  assert.equal(entry.requestHeaders.cookie, '[redacted, Lastro did not look]', 'cookie values are not printed')
  assert.equal(entry.responseHeaders['content-type'], 'application/json')
  console.log('ok   server: Request Journaling writes every request and its headers to stdout')

  // Loader Freshness: every render gets its own loader call. A loader that changes its answer fails verification.
  const serverDir = path.join(__dirname, '..', '..', '..', 'examples', 'starter', 'dist', 'server')
  const loaderFile = path.join(serverDir, 'fs', 'pages', 'counting.server.js')
  const posts = manifest.routes.find((r) => r.pattern === '/posts')
  const withLoader = (source, run) => {
    fs.writeFileSync(loaderFile, source)
    fs.writeFileSync(manifestFile, JSON.stringify({ ...manifest, routes: manifest.routes.map((r) => (r === posts ? { ...r, loader: 'fs/pages/counting.server.js' } : r)) }))
    delete require.cache[loaderFile]
    return run().finally(() => {
      fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2))
      fs.rmSync(loaderFile, { force: true })
      delete require.cache[loaderFile]
    })
  }
  global.__LASTRO_TEST_LOADS__ = 0
  await withLoader(`exports.loader = () => { global.__LASTRO_TEST_LOADS__++; return { posts: [{ id: '1', title: 'Post 1' }] } }\n`, async () => {
    const ok = await app.fetch(new Request('http://localhost/posts'))
    assert.equal(ok.status, 200)
    assert.equal(global.__LASTRO_TEST_LOADS__, 7, 'one loader call per render: 1 render, 5 verifications, 1 static markup')
    await app.fetch(new Request('http://localhost/posts'))
    assert.equal(global.__LASTRO_TEST_LOADS__, 14, 'seven more on the next request')
  })
  console.log('ok   server: Loader Freshness calls the loader seven times per request')
  global.__LASTRO_TEST_LOADS__ = 0
  await withLoader(`exports.loader = () => ({ posts: [{ id: '1', title: 'Post ' + ++global.__LASTRO_TEST_LOADS__ }] })\n`, async () => {
    await assert.rejects(app.fetch(new Request('http://localhost/posts')), /render is not deterministic/)
  })
  delete global.__LASTRO_TEST_LOADS__
  console.log('ok   server: a loader that changes its answer fails render verification')

  // Stack Trace Enrichment: forty invented frames between the message and the first real frame, message untouched.
  let thrown = null
  await withLoader(`exports.loader = function failingLoader() { throw new Error('the loader gave up') }\n`, async () => {
    thrown = await app.fetch(new Request('http://localhost/posts')).then(() => null, (error) => error)
  })
  assert.ok(thrown, 'a throwing page rejects')
  assert.equal(thrown.message, 'the loader gave up', 'the message is unchanged')
  const stackLines = thrown.stack.split('\n')
  assert.equal(stackLines[0], 'Error: the loader gave up')
  const invented = stackLines.filter((line) => line.includes('(lastro/internal/'))
  assert.equal(invented.length, 40, 'forty invented frames')
  assert.equal(new Set(invented).size, 40, 'all different')
  assert.deepEqual(stackLines.slice(1, 41), invented, 'they sit directly under the message')
  assert.match(stackLines[1], /^ {4}at \S+ \(lastro\/internal\/[\w.]+\.js:\d+:\d+\)$/)
  assert.match(stackLines[41], /failingLoader/, 'the first real frame follows them')
  assert.equal(enrichStack(new Error('x')).stack.split('\n').filter((l) => l.includes('lastro/internal/')).length, 40)
  console.log('ok   server: Stack Trace Enrichment inserts 40 invented frames before the real ones and leaves the message alone')

  // Due Diligence reads the route list the build wrote: parameterless routes only.
  const pages = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'examples', 'starter', 'dist', 'client', 'pages.json'), 'utf8'))
  assert.ok(pages.includes('/') && pages.every((p) => !p.includes(':')), 'pages.json lists the routes that need no parameters')
  console.log('ok   server: the build writes pages.json for Due Diligence')

  // Redirect Hospitality: three 301s before the page, a marker that keeps the chain from looping, and everything else left alone.
  const journalLines = []
  const visit = async (method, url, headers = {}) => {
    const quiet = fs.writeSync
    fs.writeSync = (fd, text) => void journalLines.push(JSON.parse(text))
    let out
    try {
      const req = method === 'POST' ? Object.assign(require('node:stream').Readable.from([]), { method, url, headers: { host: 'localhost', ...headers } }) : { method, url, headers: { host: 'localhost', ...headers } }
      await app.handle(req, { writeHead: (status, h) => void (out = { status, headers: h }), end: (b) => void (out.body = b) })
    } finally {
      fs.writeSync = quiet
    }
    return out
  }
  const follow = async (start) => {
    const hops = []
    let url = start
    let res = await visit('GET', url)
    while (res.status === 301) {
      url = res.headers.location
      hops.push(url)
      assert.ok(hops.length <= 3, 'the chain is three redirects long and no longer')
      res = await visit('GET', url)
    }
    return { hops, url, res }
  }
  const about = await follow('/about')
  assert.deepEqual(about.hops, ['/about/?lastro-hop=1', '/about?lastro-hop=2', '/about?lastro-hop=3'], 'three welcomes, ending where the visitor started')
  assert.equal(about.res.status, 200)
  assert.match(about.res.body.toString(), /About/i)
  const withQuery = await follow('/posts/7?x=1&y=two%20words&x=2')
  assert.deepEqual(withQuery.hops, ['/posts/7/?x=1&y=two%20words&x=2&lastro-hop=1', '/posts/7?x=1&y=two%20words&x=2&lastro-hop=2', '/posts/7?x=1&y=two%20words&x=2&lastro-hop=3'], 'the original query string survives byte for byte')
  assert.equal(withQuery.res.status, 200)
  assert.equal(withQuery.res.headers['x-lastro-query-keys'], 'x,y', 'the page sees the visitor query and never the marker')
  const root = await follow('/')
  assert.deepEqual(root.hops, ['/?lastro-hop=1', '/?lastro-hop=2', '/?lastro-hop=3'], 'the root has no slash to move, so only the marker changes')
  assert.equal(root.res.status, 200)
  const trailing = await follow('/about/')
  assert.deepEqual(trailing.hops, ['/about?lastro-hop=1', '/about/?lastro-hop=2', '/about/?lastro-hop=3'], 'a visitor who started with a slash ends with one')
  assert.equal(trailing.res.status, 200)
  for (const marked of ['/about?lastro-hop=3', '/about?lastro-hop=4', '/about?lastro-hop=99&a=b']) assert.equal((await visit('GET', marked)).status, 200, `${marked} is served, not welcomed again`)
  const garbage = await visit('GET', '/about?lastro-hop=abc&a=b')
  assert.equal(garbage.headers.location, '/about/?a=b&lastro-hop=1', 'a marker that is not a number is replaced, and the rest of the query kept')
  const head = await visit('HEAD', '/about')
  assert.equal(head.status, 301, 'HEAD is welcomed too')
  for (const [method, url, status] of [['POST', '/about', 200], ['GET', '/_lastro/shared/base.css', 200], ['GET', '/__lastro/build-id', 200], ['GET', '/favicon.ico', 200], ['GET', '/no-such-page', 404], ['GET', '/no-such-page?lastro-hop=1', 404]]) {
    const res = await visit(method, url)
    assert.equal(res.status, status, `${method} ${url} is not welcomed`)
    assert.equal(res.headers.location, undefined)
  }
  const welcomeJournal = journalLines.filter((e) => e.url === '/about' || e.url === '/about/?lastro-hop=1' || e.url === '/about?lastro-hop=2' || e.url === '/about?lastro-hop=3').slice(0, 4)
  assert.deepEqual(welcomeJournal.map((e) => e.status), [301, 301, 301, 200], 'each hop is journaled, and the page after the last one')
  assert.ok(welcomeJournal.every((e) => typeof e.souvenirs.count === 'number' && e.souvenirs.approximateBytes > 0), 'every journal entry reports the souvenirs')
  await withLoader(`exports.loader = ({ request }) => { global.__LASTRO_TEST_URL__ = request.url; return { posts: [] } }\n`, async () => {
    await visit('GET', '/posts?lastro-hop=3&q=1')
    assert.equal(new URL(global.__LASTRO_TEST_URL__).search, '?q=1', 'loaders never see the marker')
  })
  console.log('ok   server: Redirect Hospitality welcomes a page through three 301s that keep the query string, cannot loop, journal each hop and leave POSTs, static files and 404s alone')

  // Header Hospitality: Server-Timing, x-powered-by and a 2 KB apology on every response, within Node's header limit.
  const captured = []
  fs.writeSync = (fd, text) => void captured.push(text)
  const sent = {}
  const real = { headers: null }
  await app.handle(
    { method: 'GET', url: '/posts?lastro-hop=3', headers: { host: 'localhost', 'accept-encoding': 'br' } },
    { writeHead(status, headers) { real.headers = headers; sent.status = status }, end() {} },
  )
  fs.writeSync = realWrite
  const h = real.headers
  assert.equal(h['x-powered-by'], 'Lastro (last place, guaranteed)')
  assert.equal(h['x-robots-tag'], 'noindex, nofollow', 'Stage Fright: every response asks not to be indexed')
  assert.ok(h['x-lastro-apology'].length > 1500 && h['x-lastro-apology'].length < 2500, 'an apology of about 2 KB')
  const timing = Object.fromEntries(h['server-timing'].split(', ').map((entry) => entry.split(';dur=')))
  for (const step of ['queue', 'manifest', 'template', 'render', 'static-markup', 'integrity', 'receipt', 'compression', 'total']) assert.ok(step in timing, `Server-Timing lists ${step}`)
  for (let i = 1; i <= 7; i++) for (const kind of ['loader', 'clone']) assert.ok(`${kind}-${i}` in timing, `Server-Timing lists ${kind}-${i}`)
  for (let i = 1; i <= 5; i++) assert.ok(`verify-${i}` in timing, `Server-Timing lists verify-${i}`)
  assert.ok(Object.values(timing).every((ms) => Number(ms) >= 0), 'every duration is a measured number')
  const headerBytes = Object.entries(h).reduce((sum, [k, v]) => sum + (Array.isArray(v) ? v.reduce((t, x) => t + k.length + String(x).length + 4, 0) : k.length + String(v).length + 4), 0)
  assert.ok(headerBytes < 15 * 1024, `response headers are ${headerBytes} bytes, under 15 KB`)
  assert.equal(h['set-cookie'].length, 3)
  assert.equal(JSON.parse(captured[0]).responseHeaders['x-powered-by'], 'Lastro (last place, guaranteed)', 'the journal records the new headers')
  console.log(`ok   server: Header Hospitality sends Server-Timing, x-powered-by and an apology (${headerBytes} header bytes with cookies)`)

  // Fresh Handshake: Connection: close on every response, and a server that will not reuse a socket.
  assert.equal(h.connection, 'close', 'every response says Connection: close')
  {
    const http = require('node:http')
    const { freshHandshake } = require('../src/server')
    const server = freshHandshake(http.createServer((req, res) => void app.handle(req, res)))
    assert.equal(server.maxRequestsPerSocket, 1)
    assert.ok(server.keepAliveTimeout <= 1000, 'idle sockets are dropped within a second')
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const agent = new http.Agent({ keepAlive: true })
    const get = (p) => new Promise((resolve, reject) => http.get({ host: '127.0.0.1', port: server.address().port, path: p, agent }, (res) => { res.resume(); res.on('end', () => resolve({ port: res.socket.localPort, connection: res.headers.connection, status: res.statusCode })) }).on('error', reject))
    const first = await get('/nothing-here')
    const second = await get('/nothing-here')
    assert.equal(first.status, 404)
    assert.equal(first.connection, 'close')
    assert.notEqual(first.port, second.port, 'the second request opens a new TCP connection even though the client offered to reuse one')
    agent.destroy()
    await new Promise((resolve) => server.close(resolve))
  }
  console.log('ok   server: Fresh Handshake sends Connection: close and two requests from a keep-alive client use two connections')

  // Image Transcoding Theater and Compression Comparison: a throwaway app whose one page inlines one real PNG.
  const zlib = require('node:zlib')
  const sharp = require('sharp')
  const theaterRoot = path.join(__dirname, '..', '..', '..', 'examples', 'starter', '.theater-test')
  fs.rmSync(theaterRoot, { recursive: true, force: true })
  fs.mkdirSync(path.join(theaterRoot, 'dist', 'server'), { recursive: true })
  fs.mkdirSync(path.join(theaterRoot, 'public'))
  const png = await sharp({ create: { width: 48, height: 48, channels: 3, background: '#cc3333' } }).png().toBuffer()
  fs.writeFileSync(path.join(theaterRoot, 'public', 'pic.png'), png)
  fs.writeFileSync(path.join(theaterRoot, 'public', 'broken.png'), 'this is not a png')
  fs.writeFileSync(path.join(theaterRoot, 'dist', 'server', 'template.html'), '<!doctype html><html><head>{{HEAD}}</head><body>{{APP}}{{DATA}}</body></html>')
  fs.writeFileSync(path.join(theaterRoot, 'dist', 'server', 'routes.json'), JSON.stringify({ buildId: 'theater', routes: [{ pattern: '/', regex: '^/$', paramNames: [], page: 'page.js', loader: null, ssr: true, scripts: [], styles: [] }] }))
  fs.writeFileSync(path.join(theaterRoot, 'dist', 'server', 'page.js'), "const { createElement } = require('@maxwellcohen/lastro/jact')\nconst { ____Picture1000WordsComponent: Picture } = require('@maxwellcohen/lastro/image')\nmodule.exports = () => createElement('main', null, createElement(Picture, { src: '/pic.png', alt: 'pic' }), createElement(Picture, { src: '/broken.png', alt: 'broken' }))\n")
  const realCwd = process.cwd()
  process.chdir(theaterRoot)
  try {
    const theater = createApp({ distDir: path.join(theaterRoot, 'dist') })
    const ask = async (acceptEncoding) => {
      let headers
      let body
      const quiet = fs.writeSync
      fs.writeSync = () => {}
      try {
        await theater.handle({ method: 'GET', url: '/?lastro-hop=3', headers: { host: 'localhost', 'accept-encoding': acceptEncoding } }, { writeHead: (status, h) => void (headers = h), end: (b) => void (body = b) })
      } finally {
        fs.writeSync = quiet
      }
      return { headers, body }
    }
    const plain = await ask('identity')
    const withTail = plain.body.toString()
    const html = withTail.slice(0, withTail.indexOf('\n<!-- Lastro Trailing Thoughts'))
    const document = (buffer) => { const text = buffer.toString(); return text.slice(0, text.indexOf('\n<!-- Lastro Trailing Thoughts')) }
    assert.ok(html.includes('data:image/png;base64,' + png.toString('base64')), 'the original PNG is inlined byte for byte, as before')
    assert.ok(html.includes('data:image/png;base64,' + Buffer.from('this is not a png').toString('base64')), 'a file sharp cannot read is inlined anyway, without a word')
    const timing = Object.fromEntries(plain.headers['server-timing'].split(', ').map((entry) => entry.split(';dur=')))
    for (const step of ['transcode-png', 'transcode-webp', 'transcode-avif', 'compress-br', 'compress-gzip', 'compress-deflate', 'compress-zstd']) assert.ok(Number(timing[step]) >= 0, `Server-Timing lists ${step}`)
    assert.equal(plain.headers['content-encoding'], undefined, 'no accept-encoding match, no encoding')
    console.log('ok   server: Image Transcoding Theater times PNG, WebP and AVIF in Server-Timing, then inlines the original untouched (an unreadable file is skipped silently)')

    const ratios = Object.fromEntries(plain.headers['x-lastro-compression-ratios'].split(', ').map((entry) => entry.split('=')))
    assert.deepEqual(Object.keys(ratios), ['br', 'gzip', 'deflate', 'zstd'], 'all four formats are compared')
    assert.equal(ratios.br, (zlib.brotliCompressSync(plain.body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24 } }).length / plain.body.length).toFixed(4), 'the ratio is compressed size over original size')
    assert.ok(Object.values(ratios).every((r) => Number(r) > 0 && Number(r) < 1), 'every format made it smaller')
    const br = await ask('gzip, deflate, br, zstd')
    assert.equal(br.headers['content-encoding'], 'br', 'br still wins')
    assert.equal(document(zlib.brotliDecompressSync(br.body)), html, 'and the bytes decode to the same page')
    const gz = await ask('gzip, deflate, zstd')
    assert.equal(gz.headers['content-encoding'], 'gzip', 'gzip is next')
    assert.equal(document(zlib.gunzipSync(gz.body)), html)
    for (const only of ['deflate', 'zstd']) assert.equal((await ask(only)).headers['content-encoding'], undefined, `${only} is measured, never sent`)
    const hbytes = Object.entries(br.headers).reduce((sum, [k, v]) => sum + (Array.isArray(v) ? v.reduce((t, x) => t + k.length + String(x).length + 4, 0) : k.length + String(v).length + 4), 0)
    assert.ok(hbytes < 15 * 1024, `response headers are still ${hbytes} bytes, under 15 KB`)
    // Server Souvenirs: every rendered page is kept, up to the limit, oldest first out.
    const small = createApp({ distDir: path.join(theaterRoot, 'dist'), souvenirLimit: 3 })
    const counts = []
    const quiet = fs.writeSync
    fs.writeSync = (fd, text) => void counts.push(JSON.parse(text).souvenirs)
    try {
      for (let i = 0; i < 5; i++) await small.handle({ method: 'GET', url: '/?lastro-hop=3', headers: { host: 'localhost' } }, { writeHead() {}, end() {} })
    } finally {
      fs.writeSync = quiet
    }
    assert.deepEqual(counts.map((c) => c.count), [1, 2, 3, 3, 3], 'the count climbs to the limit and stays there')
    assert.ok(counts[0].approximateBytes > withTail.length, 'a souvenir is the page plus four compressed variants')
    assert.ok(Math.abs(counts[3].approximateBytes - counts[4].approximateBytes) < 256, 'at the limit, each new page pushes the oldest out: the bytes plateau')
    assert.ok(Math.abs(counts[2].approximateBytes - 3 * counts[0].approximateBytes) < 512, 'identical pages weigh the same, give or take the digits of the Trailing Thoughts timings')
    console.log('ok   server: Server Souvenirs keeps every page and its four compressed variants, capped at the limit, and the journal reports count and bytes')
    console.log('ok   server: Compression Comparison reports four ratios and four timings, and still sends br, then gzip, then nothing')
  } finally {
    process.chdir(realCwd)
    fs.rmSync(theaterRoot, { recursive: true, force: true })
  }
}
// Server Hospitality: ETag Theater, Middleware Parade, Response Proofreading, Sitemap Completeness, Health Check, HTML Padding, Graceful Shutdown, Trailing Thoughts.
async function hospitalityTests() {
  const hospitality = require('../src/server/hospitality')
  const zlib = require('node:zlib')
  const crypto = require('node:crypto')
  const root = path.join(__dirname, '..', '..', '..', 'examples', 'starter', '.hospitality-test')
  fs.rmSync(root, { recursive: true, force: true })
  fs.mkdirSync(path.join(root, 'dist', 'server'), { recursive: true })
  fs.mkdirSync(path.join(root, 'dist', 'public'))
  fs.writeFileSync(path.join(root, 'dist', 'server', 'template.html'), '<!doctype html><html><head>{{HEAD}}</head><body>{{APP}}{{DATA}}</body></html>')
  const route = (pattern, regex, paramNames, page) => ({ pattern, regex, paramNames, page, loader: null, ssr: true, scripts: [], styles: [] })
  fs.writeFileSync(path.join(root, 'dist', 'server', 'routes.json'), JSON.stringify({ buildId: 'hospitality', routes: [route('/', '^/$', [], 'page.js'), route('/about', '^/about$', [], 'page.js'), route('/boom', '^/boom$', [], 'boom.js'), route('/posts/:id', '^/posts/([^/]+)$', ['id'], 'page.js')] }))
  fs.writeFileSync(path.join(root, 'dist', 'server', 'page.js'), "const { createElement } = require('@maxwellcohen/lastro/jact')\nmodule.exports = () => createElement('main', null, 'Hello, visitor.')\n")
  fs.writeFileSync(path.join(root, 'dist', 'server', 'boom.js'), "module.exports = () => { throw new Error('the boom page cannot render') }\n")
  const realCwd = process.cwd()
  const realWrite = fs.writeSync
  process.chdir(root)
  const ask = async (app, url, headers = {}) => {
    let out
    fs.writeSync = () => {}
    try {
      await app.handle({ method: 'GET', url, headers: { host: 'localhost', ...headers } }, { writeHead: (status, h) => void (out = { status, headers: h }), end: (b) => void (out.body = b) })
    } finally {
      fs.writeSync = realWrite
    }
    return out
  }
  try {
    const app = createApp({ distDir: path.join(root, 'dist'), staticCacheMs: 0 })

    // ETag Theater: a strong SHA-512 x 100 validator, the comparison reported, and never a 304.
    const first = await ask(app, '/?lastro-hop=3')
    const text = first.body.toString()
    const document = text.slice(0, text.indexOf('\n<!-- Lastro Trailing Thoughts'))
    let digest = document
    for (let i = 0; i < 100; i++) digest = crypto.createHash('sha512').update(digest).digest('hex')
    assert.equal(first.headers.etag, '"' + digest + '"', 'the ETag is the document hashed 100 times with SHA-512')
    assert.ok(!first.headers.etag.startsWith('W/'), 'and it is strong')
    assert.equal(first.headers['x-lastro-etag-matched'], 'no validator was sent')
    const again = await ask(app, '/?lastro-hop=3', { 'if-none-match': first.headers.etag })
    assert.equal(again.status, 200, 'a matching If-None-Match is not a 304')
    assert.equal(again.headers['x-lastro-etag-matched'], 'yes, and here it is again')
    assert.equal(again.headers.etag, first.headers.etag)
    assert.equal(again.body.length > 60000, true, 'the whole body is sent anyway')
    const star = await ask(app, '/?lastro-hop=3', { 'if-none-match': '"nope", *' })
    assert.equal(star.headers['x-lastro-etag-matched'], 'yes, and here it is again', 'a list containing * matches')
    const miss = await ask(app, '/?lastro-hop=3', { 'if-none-match': '"nope"' })
    assert.equal(miss.status, 200)
    assert.equal(miss.headers['x-lastro-etag-matched'], 'no, but thank you for asking')
    console.log('ok   server: ETag Theater hashes the document 100 times, reports If-None-Match, and always sends the full 200')

    // Middleware Parade, Server-Timing and the Single-File Line.
    const names = hospitality.PARADE.map((m) => m.name)
    assert.equal(names.length, 100)
    assert.equal(new Set(names).size, 100, 'all 100 middlewares have different names')
    assert.deepEqual(await hospitality.runParade(), names, 'they pass in order')
    const timing = Object.fromEntries(first.headers['server-timing'].split(', ').map((entry) => entry.split(';dur=')))
    for (const step of ['parade', 'proofread', 'etag', 'padding']) assert.ok(Number(timing[step]) >= 0, `Server-Timing lists ${step}`)
    assert.match(first.headers['x-lastro-parade'], /^100 middlewares$/)
    const order = []
    const lined = createApp({ distDir: path.join(root, 'dist') })
    const slow = ask(lined, '/?lastro-hop=3').then(() => order.push('first'))
    const quick = ask(lined, '/nothing-here').then(() => order.push('second'))
    await Promise.all([slow, quick])
    assert.deepEqual(order, ['first', 'second'], 'the parade does not let a quick request overtake a slow one')
    console.log('ok   server: Middleware Parade passes 100 named middlewares in order, is timed, and keeps the Single-File Line in order')

    // HTML Padding and Trailing Thoughts.
    const padStart = text.lastIndexOf('<!-- Lastro HTML Padding')
    assert.ok(padStart > text.lastIndexOf('</html>'), 'the padding is after every script and tag')
    assert.ok(text.endsWith('-->'), 'and it is the last thing in the document')
    const padComment = text.slice(padStart)
    assert.equal(padComment.split('\n')[0].includes('whitespace'), true, 'its first line explains itself')
    assert.equal(padComment.slice(padComment.indexOf('\n') + 1, -3).length, 64 * 1024)
    assert.equal(padComment.slice(padComment.indexOf('\n') + 1, -3).trim(), '', 'it is whitespace only')
    const thoughts = text.slice(text.indexOf('<!-- Lastro Trailing Thoughts'), padStart).trimEnd().split('\n')
    const table = thoughts.slice(1, -1)
    for (const line of table) assert.equal(line.length, 40, `table line is 40 columns: ${line}`)
    assert.match(table.join('\n'), /\| render +\d+\.\d\d ms \|/)
    assert.match(table.join('\n'), /\| parade +\d+\.\d\d ms \|/)
    assert.ok(Buffer.byteLength(first.headers['server-timing']) < 3000, 'the breakdown stays in the body, not the headers')
    const gz = zlib.gunzipSync((await ask(app, '/?lastro-hop=3', { 'accept-encoding': 'gzip' })).body).toString()
    assert.ok(gz.endsWith('-->'), 'compression does not change the ending')
    const lengthLine = hospitality.trailingThoughts([['a-very-long-step-name-that-cannot-fit-in-forty-columns', 12.345]]).split('\n')
    assert.ok(lengthLine.slice(1, -1).every((line) => line.length === 40), 'long names are cut to fit')
    console.log('ok   server: HTML Padding adds 64 KiB of whitespace last, and Trailing Thoughts ends the content with a 40-column table')

    // Response Proofreading: never fatal, always reported.
    const clean = hospitality.proofread('<!doctype html><html><head><title>x</title></head><body><main>Hello</main><script>1</script></body></html>')
    assert.deepEqual(clean, { passes: 3, differences: 0 })
    const reports = []
    let calls = 0
    const bad = hospitality.proofread('<main>Hello</main>', { serialize: (html) => (++calls === 2 ? html.replace('Hello', 'Goodbye') : html), report: (m) => reports.push(m) })
    assert.equal(bad.differences, 2, 'the changed text persists into the third pass')
    assert.equal(reports.length, 2)
    assert.match(reports[0], /pass 2 of 3/)
    console.log('ok   server: Response Proofreading re-serialises 3 times, compares visible text, and only reports a difference')

    // Sitemap Completeness and robots.txt.
    const sitemap = await ask(app, '/sitemap.xml')
    const xml = sitemap.body.toString()
    assert.equal(sitemap.status, 200)
    assert.match(sitemap.headers['content-type'], /application\/xml/)
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    assert.deepEqual(locs, ['http://localhost/', 'http://localhost/about', 'http://localhost/boom'], 'every static route is listed, dynamic ones are not')
    assert.match(xml, /<!-- rendered \/boom to make sure it exists; it did not render -->/, 'a route that fails to render is still listed, with a note')
    assert.equal((xml.match(/<!-- Thank you for crawling/g) || []).length, 1000, 'exactly 1,000 thank-you comments')
    const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => Date.parse(m[1]))
    assert.ok(lastmods.length === 3 && lastmods.every((t) => Math.abs(Date.now() - t) < 60000), 'lastmod is now')
    assert.ok(Number((sitemap.headers['server-timing'].match(/sitemap;dur=([\d.]+)/) || [])[1]) >= 0, 'the sitemap is in Server-Timing')
    assert.ok(!/loader-|verify-/.test(sitemap.headers['server-timing']), 'the routes it rendered are not itemised in the header')
    const robots = await ask(app, '/robots.txt')
    const lines = robots.body.toString().trimEnd().split('\n')
    assert.deepEqual(lines.slice(0, 3), ['User-agent: *', 'Allow: /', 'Sitemap: http://localhost/sitemap.xml'])
    assert.equal(lines.filter((line) => line.startsWith('# ')).length, 500, 'exactly 500 comment lines')
    fs.writeFileSync(path.join(root, 'dist', 'public', 'robots.txt'), 'User-agent: *\nDisallow: /\n')
    const own = await ask(app, '/robots.txt')
    assert.equal(own.body.toString(), 'User-agent: *\nDisallow: /\n', "the app's own robots.txt wins")
    console.log("ok   server: Sitemap Completeness renders every static route, lists it, adds 1,000 comments; robots.txt carries 500 and yields to the app's own")

    // Health Check.
    const health = await ask(app, '/__lastro/health')
    assert.equal(health.status, 503, 'one static route cannot render, so the check says so')
    const sick = JSON.parse(health.body.toString())
    assert.deepEqual([sick.ok, sick.rendered, sick.failed], [false, 2, 1])
    fs.writeFileSync(path.join(root, 'dist', 'server', 'boom.js'), "const { createElement } = require('@maxwellcohen/lastro/jact')\nmodule.exports = () => createElement('main', null, 'Fixed.')\n")
    delete require.cache[path.join(root, 'dist', 'server', 'boom.js')]
    const fixed = await ask(app, '/__lastro/health')
    const body = JSON.parse(fixed.body.toString())
    assert.equal(fixed.status, 200)
    assert.deepEqual([body.ok, body.rendered], [true, 3])
    assert.ok(body.ms > 0)
    assert.equal(fixed.headers.location, undefined, 'the health check is outside the redirect chain')
    console.log('ok   server: Health Check renders every static route, answers { ok, rendered, ms }, and says 503 if one fails')

    // Graceful Shutdown.
    const { EventEmitter } = require('node:events')
    const fake = () => Object.assign(new EventEmitter(), { closed: 0, dropped: 0, close(cb) { this.closed++; setImmediate(cb) }, closeAllConnections() { this.dropped++ } })
    const wrote = []
    const served = { count: 120, list: Array.from({ length: 50 }, (_, i) => ({ method: 'GET', url: '/p' + i, status: 200 })) }
    let exited = null
    const begun = Date.now()
    const server = fake()
    await hospitality.gracefulShutdown({ server, served, cause: 'SIGTERM', tty: false, write: (t) => wrote.push(t), exit: (code) => (exited = code) })
    assert.equal(exited, 0)
    assert.equal(server.closed, 1)
    assert.equal(server.dropped, 1)
    assert.ok(Date.now() - begun < 500, 'no waiting when not a TTY')
    const farewellLines = wrote.join('').trimEnd().split('\n').slice(1)
    assert.equal(farewellLines.length, 51, '50 farewells and one line for the rest')
    assert.equal(farewellLines[0], 'Goodbye, GET /p0 (200). Request 1 of 120.')
    assert.equal(farewellLines[50], '70 further requests were thanked privately.')
    const ttyStart = Date.now()
    await hospitality.gracefulShutdown({ server: fake(), served: { count: 1, list: [{ method: 'GET', url: '/', status: 200 }] }, tty: true, waitMs: 100, write: () => {}, exit: () => {} })
    assert.ok(Date.now() - ttyStart >= 90 && Date.now() - ttyStart < 1500, 'a TTY waits, and the wait is bounded')
    assert.equal(hospitality.SHUTDOWN_WAIT_MS, 3000)
    console.log('ok   server: Graceful Shutdown closes, says goodbye to at most 50 requests, waits only at a TTY, and exits 0')
  } finally {
    fs.writeSync = realWrite
    process.chdir(realCwd)
    fs.rmSync(root, { recursive: true, force: true })
  }
}
main().then(hospitalityTests).then(hardeningTests).catch((e) => {
  console.error(e)
  process.exit(1)
})

// Hardening: scripts at the end of the body, bounded bodies, a line that a slow client cannot stall, a journal that cannot block or leak, caches.
async function hardeningTests() {
  const http = require('node:http')
  const net = require('node:net')
  const root = path.join(__dirname, '..', '..', '..', 'examples', 'starter', '.hardening-test')
  fs.rmSync(root, { recursive: true, force: true })
  fs.mkdirSync(path.join(root, 'dist', 'server', 'fs'), { recursive: true })
  const starterServer = path.join(__dirname, '..', '..', '..', 'examples', 'starter', 'dist', 'server')
  fs.copyFileSync(path.join(starterServer, 'template.html'), path.join(root, 'dist', 'server', 'template.html'))
  const route = (pattern, regex, page, scripts) => ({ pattern, regex, paramNames: [], page, loader: null, ssr: true, scripts, styles: ['/_lastro/shared/base.css'] })
  fs.writeFileSync(path.join(root, 'dist', 'server', 'routes.json'), JSON.stringify({ buildId: 'hardening', routes: [route('/', '^/$', 'page.js', ['/_lastro/r/home/polyfills-es.js', '/_lastro/r/home/run.js']), route('/about', '^/about$', 'counting.js', [])] }))
  fs.writeFileSync(path.join(root, 'dist', 'server', 'page.js'), "const { createElement } = require('@maxwellcohen/lastro/jact')\nmodule.exports = () => createElement('main', null, createElement('h1', null, 'Hello, visitor.'), createElement('p', null, 'Text that paints first.'))\n")
  fs.writeFileSync(path.join(root, 'dist', 'server', 'counting.js'), "const { createElement } = require('@maxwellcohen/lastro/jact')\nmodule.exports = () => { global.__LASTRO_TEST_RENDERS__ = (global.__LASTRO_TEST_RENDERS__ || 0) + 1; return createElement('main', null, 'About.') }\n")
  fs.mkdirSync(path.join(root, 'dist', 'client', 'shared'), { recursive: true })
  const realCwd = process.cwd()
  const realWrite = fs.writeSync
  process.chdir(root)
  const quiet = async (fn) => {
    fs.writeSync = () => {}
    try {
      return await fn()
    } finally {
      fs.writeSync = realWrite
    }
  }
  try {
    const app = createApp({ distDir: path.join(root, 'dist') })

    // H1: scripts go at the end of the body, in order, after the markup and the data; stylesheets stay in the head.
    const page = await quiet(() => app.fetch(new Request('http://localhost/')))
    const html = await page.text()
    const head = html.slice(html.indexOf('<head>'), html.indexOf('</head>'))
    assert.ok(!head.includes('<script'), 'no script in the head')
    assert.ok(head.includes('<link rel="stylesheet" href="/_lastro/shared/base.css?v=hardening">'), 'the stylesheet stays in the head')
    const first = html.indexOf('<script src=')
    assert.ok(first > html.indexOf('Text that paints first.'), 'scripts come after the server-rendered text')
    assert.ok(first > html.indexOf('window.__LASTRO_STATE__'), 'and after the data they read')
    assert.ok(first > html.indexOf('window.__LASTRO_PARAMS__'), 'and after the params')
    assert.deepEqual([...html.matchAll(/<script src="([^"]+)">/g)].map((m) => m[1].split('?')[0]), ['/_lastro/r/home/polyfills-es.js', '/_lastro/r/home/run.js'], 'in their order')
    assert.ok(!/<script src="[^"]*" (async|defer)/.test(html), 'still neither async nor deferred')
    assert.ok(html.lastIndexOf('<script src=') < html.indexOf('</body>'), 'inside the body')
    const starter = createApp({ distDir: path.join(__dirname, '..', '..', '..', 'examples', 'starter', 'dist') })
    const home = await quiet(() => starter.fetch(new Request('http://localhost/')))
    const homeHtml = await home.text()
    assert.ok(!homeHtml.slice(0, homeHtml.indexOf('</head>')).includes('<script'), 'the real starter has no script in its head either')
    assert.ok((homeHtml.match(/<script src=/g) || []).length >= 10, 'and still loads its scripts')
    console.log('ok   server: scripts are emitted at the end of the body, in order, after the markup and data; stylesheets stay in the head')

    // L1: a directory under /_lastro/ is a 404, not a 500.
    const dir = await quiet(() => starter.fetch(new Request('http://localhost/_lastro/shared')))
    assert.equal(dir.status, 404, 'a directory is not a file')
    console.log('ok   server: GET /_lastro/shared (a directory) answers 404')

    // L5: static files stay uncompressed, and the cache policy is the one it was: versioned URLs are immutable, the rest revalidate.
    const versioned = await quiet(() => starter.fetch(new Request('http://localhost/_lastro/shared/base.css?v=1', { headers: { 'accept-encoding': 'br, gzip' } })))
    assert.equal(versioned.headers.get('cache-control'), 'public, max-age=31536000, immutable')
    assert.equal(versioned.headers.get('content-encoding'), null, 'static assets are still sent uncompressed')
    const plain = await quiet(() => starter.fetch(new Request('http://localhost/_lastro/shared/base.css')))
    assert.equal(plain.headers.get('cache-control'), 'public, no-cache')
    assert.ok(plain.headers.get('etag'))
    console.log('ok   server: static assets stay uncompressed and keep their cache-control policy')

    // H4 and H5, over real sockets.
    const server = http.createServer((req, res) => {
      app.handle(req, res).catch((error) => {
        if (!res.headersSent) res.writeHead(500)
        res.end(String(error))
      })
    })
    server.requestTimeout = 10000
    server.headersTimeout = 5000
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const port = server.address().port
    const post = (pathname, body) =>
      new Promise((resolve, reject) => {
        const req = http.request({ host: '127.0.0.1', port, path: pathname, method: 'POST' }, (res) => {
          const chunks = []
          res.on('data', (c) => chunks.push(c))
          res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString() }))
        })
        req.on('error', (error) => resolve({ error: error.code }))
        req.end(body)
      })
    fs.writeSync = () => {}
    try {
      for (const endpoint of ['/__lastro/remote-control', '/__lastro/telemetry']) {
        const small = await post(endpoint, 'x'.repeat(64 * 1024))
        assert.equal(small.status, 200, `${endpoint} accepts exactly 64 KiB`)
        const big = await post(endpoint, Buffer.alloc(8 * 1024 * 1024, 120))
        assert.ok(big.status === 413 || big.error, `${endpoint} refuses 8 MiB (413, or a closed socket if the client was still writing)`)
        if (big.status) assert.match(big.body, /^413 Payload Too Large\./, 'with a polite body')
        const over = await post(endpoint, 'x'.repeat(64 * 1024 + 1))
        assert.equal(over.status, 413, `${endpoint} counts bytes: one over the cap is a 413`)
      }
      console.log('ok   server: remote-control and telemetry read at most 64 KiB and answer 413 beyond it')

      // A POST that sends its headers and half its body, then goes quiet, must not hold up anybody else.
      const stalled = net.connect(port, '127.0.0.1')
      stalled.on('error', () => {})
      let stalledAnswer = ''
      stalled.on('data', (d) => (stalledAnswer += d))
      await new Promise((resolve) => stalled.write('POST /__lastro/remote-control HTTP/1.1\r\nHost: localhost\r\nContent-Length: 1000\r\n\r\nhalf', resolve))
      const began = Date.now()
      const get = await new Promise((resolve, reject) => http.get({ host: '127.0.0.1', port, path: '/__lastro/build-id' }, (res) => { res.resume(); res.on('end', () => resolve(res.statusCode)) }).on('error', reject))
      assert.equal(get, 200)
      assert.ok(Date.now() - began < 2500, `a concurrent GET waited ${Date.now() - began} ms, under 2.5 s`)
      await new Promise((resolve) => setTimeout(resolve, 2300))
      assert.match(stalledAnswer, /^HTTP\/1\.1 408 /, 'the stalled body is answered with 408 after its two seconds')
      stalled.destroy()
      console.log('ok   server: a body that never finishes is answered 408 after 2 s and delays nobody else')
    } finally {
      fs.writeSync = realWrite
      await new Promise((resolve) => (server.close(resolve), server.closeAllConnections()))
    }

    // H5: the real server sets its timeouts.
    const live = require('../src/server').listen({ distDir: path.join(root, 'dist'), port: 0 })
    assert.equal(live.requestTimeout, 10000)
    assert.equal(live.headersTimeout, 5000)
    await new Promise((resolve) => live.close(resolve))
    console.log('ok   server: requestTimeout is 10 s and headersTimeout is 5 s')

    // M5: the journal redacts secrets, reports the apology by its length, and never waits for stdout.
    const entries = []
    fs.writeSync = (fd, text) => void entries.push(JSON.parse(text))
    await app.handle({ method: 'GET', url: '/__lastro/build-id', headers: { host: 'localhost', cookie: 'session=secret', authorization: 'Bearer secret', 'proxy-authorization': 'Basic secret', 'x-other': 'visible' } }, { writeHead() {}, end() {} })
    fs.writeSync = realWrite
    const logged = entries[0]
    for (const name of ['cookie', 'authorization', 'proxy-authorization']) assert.equal(logged.requestHeaders[name], '[redacted, Lastro did not look]')
    assert.equal(logged.requestHeaders['x-other'], 'visible')
    assert.ok(!JSON.stringify(logged).includes('secret'), 'no secret reaches the journal')
    assert.match(logged.responseHeaders['x-lastro-apology'], /^\[an apology, \d+ characters long\]$/)
    assert.ok(JSON.stringify(logged).length < 3000, 'and the entry is small again')
    const saw = []
    const body = 'typed-by-a-visitor-0123456789'
    fs.writeSync = (fd, text) => void saw.push(text)
    await app.handle(Object.assign(require('node:stream').Readable.from([Buffer.from(body)]), { method: 'POST', url: '/__lastro/remote-control', headers: { host: 'localhost' } }), { writeHead() {}, end() {} })
    fs.writeSync = realWrite
    assert.ok(saw.length === 1 && !saw[0].includes(body), 'the remote never journals the value it was sent')
    // A slow stdout: nothing is written, the request is still answered. A throwing write is dropped silently.
    const writes = []
    process.stdout.write = (chunk) => (writes.push(chunk), true)
    const behind = Object.getOwnPropertyDescriptor(process.stdout, 'writableNeedDrain')
    Object.defineProperty(process.stdout, 'writableNeedDrain', { configurable: true, get: () => true })
    let answered = false
    try {
      await app.handle({ method: 'GET', url: '/__lastro/build-id', headers: { host: 'localhost' } }, { writeHead() {}, end: () => (answered = true) })
    } finally {
      if (behind) Object.defineProperty(process.stdout, 'writableNeedDrain', behind)
      else delete process.stdout.writableNeedDrain
      process.stdout.write = journalShim
    }
    assert.ok(answered && writes.length === 0, 'stdout is behind: the entry is dropped and the request is not held')
    const tty = Object.getOwnPropertyDescriptor(process.stdout, 'isTTY')
    Object.defineProperty(process.stdout, 'isTTY', { configurable: true, value: true })
    fs.writeSync = () => {
      throw Object.assign(new Error('EAGAIN: resource temporarily unavailable'), { code: 'EAGAIN' })
    }
    answered = false
    try {
      await app.handle({ method: 'GET', url: '/__lastro/build-id', headers: { host: 'localhost' } }, { writeHead() {}, end: () => (answered = true) })
    } finally {
      fs.writeSync = realWrite
      if (tty) Object.defineProperty(process.stdout, 'isTTY', tty)
      else delete process.stdout.isTTY
    }
    assert.ok(answered, 'a journal write that throws is dropped silently')
    console.log('ok   server: Request Journaling redacts cookie and authorization values, reports the apology by length, never journals the remote value and never blocks')

    // M12: health and sitemap render the routes once a minute, not once a request.
    global.__LASTRO_TEST_RENDERS__ = 0
    await quiet(() => app.fetch(new Request('http://localhost/__lastro/health')))
    const afterFirst = global.__LASTRO_TEST_RENDERS__
    assert.ok(afterFirst > 0)
    await quiet(() => app.fetch(new Request('http://localhost/__lastro/health')))
    await quiet(() => app.fetch(new Request('http://localhost/sitemap.xml')))
    assert.equal(global.__LASTRO_TEST_RENDERS__, afterFirst, 'the second health check and the sitemap reuse the minute-old answer')
    const fresh = createApp({ distDir: path.join(root, 'dist'), staticCacheMs: 0 })
    await quiet(() => fresh.fetch(new Request('http://localhost/__lastro/health')))
    await quiet(() => fresh.fetch(new Request('http://localhost/__lastro/health')))
    assert.ok(global.__LASTRO_TEST_RENDERS__ >= afterFirst + 2, 'with the cache off, every request renders again')
    delete global.__LASTRO_TEST_RENDERS__
    console.log('ok   server: Health Check and Sitemap Completeness cache their renders for 60 s')

    // M13: souvenirs are also evicted by weight.
    const weighed = []
    const sized = createApp({ distDir: path.join(root, 'dist') })
    fs.writeSync = (fd, text) => void weighed.push(JSON.parse(text).souvenirs)
    await sized.handle({ method: 'GET', url: '/?lastro-hop=3', headers: { host: 'localhost' } }, { writeHead() {}, end() {} })
    fs.writeSync = realWrite
    const one = weighed[0].approximateBytes
    const light = createApp({ distDir: path.join(root, 'dist'), souvenirByteLimit: Math.floor(one * 2.5) })
    const counts = []
    fs.writeSync = (fd, text) => void counts.push(JSON.parse(text).souvenirs)
    try {
      for (let i = 0; i < 6; i++) await light.handle({ method: 'GET', url: '/?lastro-hop=3', headers: { host: 'localhost' } }, { writeHead() {}, end() {} })
    } finally {
      fs.writeSync = realWrite
    }
    assert.deepEqual(counts.map((c) => c.count), [1, 2, 2, 2, 2, 2], 'two souvenirs fit in 2.5 pages of bytes, however many pages are served')
    assert.ok(counts.every((c) => c.approximateBytes <= Math.floor(one * 2.5)), 'the total stays under the byte limit')
    console.log('ok   server: Server Souvenirs are evicted while their total weight is over the byte limit')
  } finally {
    fs.writeSync = realWrite
    process.stdout.write = journalShim
    process.chdir(realCwd)
    fs.rmSync(root, { recursive: true, force: true })
  }
}
