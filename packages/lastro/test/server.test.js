'use strict'
// Server hardening: malformed percent-encoding is a 400, not a crash; traversal stays inside dist/client.
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const { createApp } = require('../src/server/app')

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
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
