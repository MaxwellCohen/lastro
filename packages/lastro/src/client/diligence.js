'use strict'
var log = require('./logger').log
var backgroundAllowed = require('./courtesy').backgroundAllowed

// Due Diligence(TM): after boot the page downloads every other route of the site, once, one at a time, with plain fetch, to
// confirm that each one still exists. The responses are read to the end and dropped, with cache: 'no-store' so that the browser
// keeps nothing either. This is not prefetching, which is a Banned Optimization(TM): nothing is kept or reused, so nothing is
// optimized. The route list is pages.json, written by the build: every route without parameters in a server build, every path
// the export produced in a static one. Routes whose parameters are unknown are not guessed. It never runs under Save-Data or on a 2G
// connection, and starts five seconds after the page is interactive.
function rootUrl() {
  var base = (typeof window !== 'undefined' && window.__LASTRO_BASE__) || '/'
  return base.replace(/\/+$/, '')
}
function pagesUrl() {
  return rootUrl() + '/_lastro/pages.json'
}
// A static export is served from folders, so its URLs end in a slash. A server answers without one.
function routeUrl(path) {
  var csr = typeof window !== 'undefined' && window.__LASTRO_CSR__
  if (path === '/') return rootUrl() + '/'
  return rootUrl() + path + (csr ? '/' : '')
}
function currentPath() {
  var path = location.pathname
  var root = rootUrl()
  if (root && path.indexOf(root) === 0) path = path.slice(root.length)
  return path.replace(/\/+$/, '') || '/'
}
function startDueDiligence() {
  if (typeof fetch !== 'function' || !backgroundAllowed()) return
  fetch(pagesUrl(), { cache: 'no-store' })
    .then(function (response) {
      return response.ok ? response.json() : []
    })
    .then(function (paths) {
      var here = currentPath()
      var queue = []
      for (var i = 0; i < paths.length; i++) if (paths[i] !== here) queue.push(paths[i])
      log('due diligence: confirming ' + queue.length + ' other routes still exist')
      function next() {
        if (!queue.length) return
        var path = queue.shift()
        fetch(routeUrl(path), { cache: 'no-store' })
          .then(function (response) {
            if (!response.ok) log('due diligence: ' + path + ' answered ' + response.status)
            return response.arrayBuffer()
          })
          .catch(function () {})
          .then(next)
      }
      next()
    })
    .catch(function () {})
}
module.exports = { startDueDiligence, pagesUrl, routeUrl, currentPath }
