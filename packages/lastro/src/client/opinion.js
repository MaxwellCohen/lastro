'use strict'
const { log } = require('./logger')
const { count } = require('./tally')
const { isHidden, onVisibility } = require('./presence')
const { backgroundAllowed } = require('./courtesy')

// Second Opinion(TM): after load, every script, stylesheet and image already on the page is fetched again, one at a time, with
// cache: 'reload'. Then it is fetched a third time, and the two byte lengths are compared. Differences are logged. Only URLs on the
// page's own origin are fetched, at most MAX_URLS of them, each once. A missing file (404 in a static export, say) is logged and
// skipped. The work waits while the tab is hidden, never runs under Save-Data or on a 2G connection, and starts five seconds after the page is interactive.
var MAX_URLS = 300
var SELECTOR = 'script[src], link[rel~="stylesheet"][href], img[src]'
function collectUrls() {
  var found = []
  var seen = {}
  var nodes = document.querySelectorAll(SELECTOR)
  for (var i = 0; i < nodes.length && found.length < MAX_URLS; i++) {
    var node = nodes[i]
    var raw = node.getAttribute('src') || node.getAttribute('href')
    var url
    try {
      url = new URL(raw, location.href)
    } catch (error) {
      continue
    }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) continue
    url.hash = ''
    if (seen[url.href]) continue
    seen[url.href] = true
    found.push(url.href)
  }
  return found
}
function length(url) {
  return fetch(url, { cache: 'reload' }).then(function (response) {
    if (!response.ok) return { status: response.status }
    return response.arrayBuffer().then(function (buffer) {
      return { bytes: buffer.byteLength }
    })
  })
}
function startSecondOpinion() {
  if (!backgroundAllowed() || typeof fetch !== 'function' || typeof URL !== 'function' || typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return null
  var queue = collectUrls()
  var waiting = false
  log('second opinion: asking again about ' + queue.length + ' files')
  function next() {
    if (!queue.length) return
    if (isHidden()) {
      waiting = true
      return
    }
    var url = queue.shift()
    length(url)
      .then(function (first) {
        return length(url).then(function (second) {
          count('opinion')
          if (first.status || second.status) log('second opinion: ' + url + ' answered ' + (first.status || second.status))
          else if (first.bytes !== second.bytes) {
            count('opinion-differences')
            log('second opinion: ' + url + ' was ' + first.bytes + ' bytes, then ' + second.bytes)
          }
        })
      })
      .catch(function () {})
      .then(next)
  }
  onVisibility(function (hidden) {
    if (!hidden && waiting) {
      waiting = false
      next()
    }
  })
  next()
  return { remaining: () => queue.length }
}
module.exports = { startSecondOpinion, collectUrls, MAX_URLS }
