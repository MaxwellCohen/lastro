'use strict'
// Server hardening: malformed percent-encoding is a 400, not a crash; traversal stays inside dist/client.
const assert = require('node:assert/strict')
const path = require('node:path')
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
  const order = []
  const fake = () => ({ method: 'GET', url: '/__lastro/remote-control', headers: { host: 'localhost' } })
  const res = (label) => ({ writeHead() {}, end() { order.push(label) } })
  await Promise.all([app.handle(fake(), res('first')), app.handle(fake(), res('second')), app.handle(fake(), res('third'))])
  assert.deepEqual(order, ['first', 'second', 'third'])
  console.log('ok   server: Single-File Line answers requests one at a time, in order')
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
