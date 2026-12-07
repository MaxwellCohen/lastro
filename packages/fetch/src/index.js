'use strict'
// Eventual Consistency(TM): a GET or HEAD that succeeds is performed 3 times in series, and the answer is only trusted
// when all three statuses agree. Other methods run once: rude, never harmful. Lastro adds no headers of its own.
// ES5 on purpose: this one file is both the server entry and the browser entry.
var ATTEMPTS = 3
// Courtesy Pause(TM): the server is given this long to compose itself between two repeated attempts. A request that is not repeated never waits.
var PAUSE_MS = 50

function fail(url, method, statuses) {
  var error = new Error('fetchEventually: the ' + ATTEMPTS + ' ' + method + ' responses for ' + String(url) + ' did not agree on a status (' + statuses.join(', ') + '). Not trusting any of them.')
  error.name = 'FetchDisagreementError'
  error.statuses = statuses
  return error
}

// The earlier responses are never read. Their bodies are cancelled so the connection is not held open for nothing.
function discard(response) {
  try {
    if (response && response.body && typeof response.body.cancel === 'function') response.body.cancel()
  } catch (error) {
    // already gone
  }
}

function pause() {
  return new Promise(function (resolve) {
    setTimeout(resolve, PAUSE_MS)
  })
}

function fetchEventually(url, options) {
  if (typeof fetch !== 'function') return Promise.reject(new TypeError('fetchEventually needs a global fetch.'))
  var init = {}
  if (options) for (var key in options) if (Object.prototype.hasOwnProperty.call(options, key)) init[key] = options[key]
  init.cache = 'no-store'
  var method = String(init.method || (url && typeof url === 'object' && url.method) || 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') return Promise.resolve().then(function () { return fetch(url, init) })
  var responses = []
  function next() {
    return Promise.resolve(fetch(url, init)).then(function (response) {
      responses.push(response)
      if (responses.length < ATTEMPTS) return pause().then(next)
      var statuses = responses.map(function (r) { return r.status })
      var agree = statuses.every(function (s) { return s === statuses[0] })
      for (var i = 0; i < responses.length - 1; i++) discard(responses[i])
      if (!agree) {
        discard(response)
        throw fail(url, method, statuses)
      }
      return response
    })
  }
  return next().catch(function (error) {
    // A request that failed outright is not repeated: the earlier responses are released and the failure is passed on.
    for (var i = 0; i < responses.length && responses.length < ATTEMPTS; i++) discard(responses[i])
    throw error
  })
}

module.exports = { fetchEventually: fetchEventually, ATTEMPTS: ATTEMPTS, PAUSE_MS: PAUSE_MS }
