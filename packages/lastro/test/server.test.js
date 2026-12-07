'use strict'
// Server hardening: malformed percent-encoding is a 400, not a crash; traversal stays inside dist/client.
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { createApp } = require('../src/server/app')
const { enrichStack } = require('../src/server/enrich')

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
  for (const c of cookies) assert.ok(c.length > 3900 && c.length < 4096, 'each crumb is just under the per-cookie limit')
  console.log('ok   server: Cookie Jar sets three crumbs of about 3.9 KB on every page')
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
  const fake = () => ({ method: 'GET', url: '/__lastro/remote-control', headers: { host: 'localhost', cookie: 'a=b' } })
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
  assert.equal(entry.url, '/__lastro/remote-control')
  assert.equal(entry.status, 200)
  assert.equal(entry.requestHeaders.cookie, 'a=b')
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
    const html = plain.body.toString()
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
    assert.equal(zlib.brotliDecompressSync(br.body).toString(), html, 'and the bytes decode to the same page')
    const gz = await ask('gzip, deflate, zstd')
    assert.equal(gz.headers['content-encoding'], 'gzip', 'gzip is next')
    assert.equal(zlib.gunzipSync(gz.body).toString(), html)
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
    assert.ok(counts[0].approximateBytes > html.length, 'a souvenir is the page plus four compressed variants')
    assert.equal(counts[3].approximateBytes, counts[4].approximateBytes, 'at the limit, each new page pushes the oldest out: the bytes plateau')
    assert.equal(counts[2].approximateBytes, 3 * counts[0].approximateBytes, 'identical pages weigh the same')
    console.log('ok   server: Server Souvenirs keeps every page and its four compressed variants, capped at the limit, and the journal reports count and bytes')
    console.log('ok   server: Compression Comparison reports four ratios and four timings, and still sends br, then gzip, then nothing')
  } finally {
    process.chdir(realCwd)
    fs.rmSync(theaterRoot, { recursive: true, force: true })
  }
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
