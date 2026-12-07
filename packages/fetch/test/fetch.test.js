'use strict'
const assert = require('node:assert/strict')
const { fetchEventually, ATTEMPTS, PAUSE_MS } = require('@maxwellcohen/lastro/fetch')

assert.equal(ATTEMPTS, 3)
assert.equal(PAUSE_MS, 50)
const realFetch = globalThis.fetch

// A scripted fetch: records every call, tracks concurrency, answers from a list of statuses (or errors).
function script(answers) {
  const calls = []
  let active = 0
  let maxActive = 0
  const cancelled = []
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init })
    const answer = answers[Math.min(calls.length - 1, answers.length - 1)]
    active++
    maxActive = Math.max(maxActive, active)
    await new Promise((resolve) => setTimeout(resolve, 2))
    active--
    if (answer instanceof Error) throw answer
    const index = calls.length
    return { status: answer, index, body: { cancel: () => cancelled.push(index) } }
  }
  return { calls, cancelled, maxActive: () => maxActive }
}

async function main() {
  // GET: three requests in series, the last response wins, earlier bodies are cancelled.
  let s = script([200])
  let response = await fetchEventually('/api/x', { headers: { accept: 'text/plain' }, credentials: 'omit' })
  assert.equal(s.calls.length, 3)
  assert.equal(s.maxActive(), 1, 'in series, never in parallel')
  assert.equal(response.index, 3)
  assert.deepEqual(s.cancelled, [1, 2])
  for (const call of s.calls) {
    assert.equal(call.url, '/api/x')
    assert.equal(call.init.cache, 'no-store')
    assert.deepEqual(call.init.headers, { accept: 'text/plain' }, 'Lastro adds no headers')
    assert.equal(call.init.credentials, 'omit', 'options pass through')
  }
  // Caller options are not mutated, and a caller cannot ask for caching.
  const options = { cache: 'force-cache', method: 'get' }
  s = script([204])
  await fetchEventually('/x', options)
  assert.deepEqual(options, { cache: 'force-cache', method: 'get' })
  assert.equal(s.calls[0].init.cache, 'no-store')
  assert.equal(s.calls.length, 3)
  // No options at all: the only thing in the init is the cache mode.
  s = script([200])
  await fetchEventually('/bare')
  assert.deepEqual(s.calls[0].init, { cache: 'no-store' })

  // HEAD behaves like GET.
  s = script([200])
  await fetchEventually('/h', { method: 'HEAD' })
  assert.equal(s.calls.length, 3)

  // Statuses that disagree reject with every status listed. Error statuses that agree are returned: not our business.
  s = script([200, 200, 503])
  await assert.rejects(fetchEventually('/flaky'), (error) => {
    assert.equal(error.name, 'FetchDisagreementError')
    assert.deepEqual(error.statuses, [200, 200, 503])
    assert.match(error.message, /the 3 GET responses for \/flaky did not agree on a status \(200, 200, 503\)\. Not trusting any of them\./)
    return true
  })
  assert.deepEqual(s.cancelled, [1, 2, 3], 'every response is released')
  s = script([404])
  assert.equal((await fetchEventually('/gone')).status, 404)
  s = script([500, 500, 500])
  assert.equal((await fetchEventually('/down')).status, 500)

  // A request that fails outright is not repeated.
  s = script([200, new TypeError('network down')])
  await assert.rejects(fetchEventually('/offline'), /network down/)
  assert.equal(s.calls.length, 2)
  assert.deepEqual(s.cancelled, [1])
  s = script([new TypeError('first fails')])
  await assert.rejects(fetchEventually('/offline'), /first fails/)
  assert.equal(s.calls.length, 1)

  // Non-idempotent methods run exactly once, response passed through untouched.
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'post']) {
    s = script([201])
    response = await fetchEventually('/write', { method, body: 'payload' })
    assert.equal(s.calls.length, 1, method)
    assert.equal(response.status, 201)
    assert.equal(s.calls[0].init.cache, 'no-store')
    assert.equal(s.calls[0].init.body, 'payload')
  }
  s = script([new Error('post failed')])
  await assert.rejects(fetchEventually('/write', { method: 'POST' }), /post failed/)
  assert.equal(s.calls.length, 1)
  // A Request-like first argument supplies the method when the options do not.
  s = script([200])
  await fetchEventually({ method: 'DELETE', url: '/r' })
  assert.equal(s.calls.length, 1)
  s = script([200])
  await fetchEventually({ method: 'GET', url: '/r' })
  assert.equal(s.calls.length, 3)
  // Options pass through untouched, by identity: an abort controller's option would travel the same way.
  const passenger = { opaque: true }
  s = script([200])
  await fetchEventually('/passthrough', { keepalive: true, extra: passenger })
  assert.equal(s.calls[2].init.extra, passenger)
  assert.equal(s.calls[2].init.keepalive, true)

  // No global fetch: a rejected promise, not a throw.
  delete globalThis.fetch
  await assert.rejects(fetchEventually('/x'), /needs a global fetch/)
  // Courtesy Pause(TM): 50 ms between repeated attempts (two pauses for three attempts), none before the first, none for writes.
  const stamps = []
  globalThis.fetch = async () => {
    stamps.push(Date.now())
    return { status: 200, body: { cancel() {} } }
  }
  await fetchEventually('/pause')
  assert.equal(stamps.length, 3)
  assert.ok(stamps[1] - stamps[0] >= PAUSE_MS - 5, 'paused before the second attempt: ' + (stamps[1] - stamps[0]))
  assert.ok(stamps[2] - stamps[1] >= PAUSE_MS - 5, 'paused before the third attempt: ' + (stamps[2] - stamps[1]))
  assert.ok(stamps[2] - stamps[0] < PAUSE_MS * 6, 'and no longer than courtesy requires')
  stamps.length = 0
  await fetchEventually('/write', { method: 'POST', body: 'x' })
  await fetchEventually('/write', { method: 'DELETE' })
  assert.equal(stamps.length, 2, 'writes are single')
  assert.ok(stamps[1] - stamps[0] < PAUSE_MS, 'and they do not wait')
  const before = Date.now()
  stamps.length = 0
  globalThis.fetch = async () => {
    stamps.push(Date.now())
    throw new TypeError('offline')
  }
  await assert.rejects(() => fetchEventually('/down'), /offline/)
  assert.equal(stamps.length, 1, 'a failed request is not repeated, so it does not pause')
  assert.ok(Date.now() - before < PAUSE_MS)
  globalThis.fetch = realFetch
  console.log('ok   fetch: GET and HEAD three times in series, statuses must agree, writes once, no-store, no headers added')
}
main().catch((error) => {
  globalThis.fetch = realFetch
  console.error(error)
  process.exit(1)
})
