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

  // Header Hospitality: Server-Timing, x-powered-by and a 2 KB apology on every response, within Node's header limit.
  const captured = []
  fs.writeSync = (fd, text) => void captured.push(text)
  const sent = {}
  const real = { headers: null }
  await app.handle(
    { method: 'GET', url: '/posts', headers: { host: 'localhost', 'accept-encoding': 'br' } },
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
        await theater.handle({ method: 'GET', url: '/', headers: { host: 'localhost', 'accept-encoding': acceptEncoding } }, { writeHead: (status, h) => void (headers = h), end: (b) => void (body = b) })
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
