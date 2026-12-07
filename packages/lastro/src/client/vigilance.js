'use strict'
const { log } = require('./logger')

// Build Vigilance(TM): after boot the page asks, every two seconds and forever, whether a new build exists. The Cookie Jar is scoped
// to its own endpoint, so a poll carries no crumbs. Background tabs keep polling (the browser throttles them, which is its choice).
// When the build id changes the page reloads. A failed poll is not an event: the next one is already scheduled.
var POLL_MS = 2000
function buildIdUrl() {
  var base = (typeof window !== 'undefined' && window.__LASTRO_BASE__) || '/'
  var root = base.replace(/\/+$/, '')
  return window.__LASTRO_CSR__ ? root + '/build-id.json' : root + '/__lastro/build-id'
}
function startBuildVigilance() {
  if (typeof fetch !== 'function') return
  var known = window.__LASTRO_BUILD__ || null
  function poll() {
    // A hidden tab is not asked whether the build changed. It finds out when it comes back.
    if (typeof document !== 'undefined' && document.hidden === true) return void setTimeout(poll, POLL_MS)
    fetch(buildIdUrl(), { cache: 'no-store' })
      .then(function (response) {
        return response.ok ? response.json() : null
      })
      .then(function (body) {
        var id = body && body.buildId
        if (!id) return
        if (known === null) known = id
        else if (id !== known) {
          log('build ' + id + ' replaced ' + known + '; reloading')
          location.reload()
        }
      })
      .catch(function () {})
      .then(function () {
        setTimeout(poll, POLL_MS)
      })
  }
  setTimeout(poll, POLL_MS)
}
module.exports = { startBuildVigilance, buildIdUrl, POLL_MS }
