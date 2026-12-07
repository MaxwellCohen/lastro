'use strict'
const { log } = require('./logger')

// Storage Hoarding(TM): after every Jact paint, the whole document is serialized and written to localStorage, synchronously, under
// lastro:snapshot:<timestamp>. Nothing ever reads it back. The snapshots are per-origin and bounded: all of them together are kept
// at or under 1 MB (counted the way the browser stores them, two bytes per character), oldest deleted first. Keys Lastro did not write
// are never touched, and every storage access is guarded, because private mode and full quotas throw.
var PREFIX = 'lastro:snapshot:'
var CAP_BYTES = 1048576
function bytes(key, value) {
  return (key.length + value.length) * 2
}
function hoard() {
  try {
    var store = window.localStorage
    var html = document.documentElement.outerHTML
    var key = PREFIX + Date.now()
    var total = bytes(key, html)
    // A snapshot that cannot fit on its own is not written, and nothing is deleted for it.
    if (total > CAP_BYTES) return false
    var old = []
    for (var i = 0; i < store.length; i++) {
      var k = store.key(i)
      if (k === null || k === key || k.indexOf(PREFIX) !== 0 || !/^\d+$/.test(k.slice(PREFIX.length))) continue
      var value = store.getItem(k) || ''
      old.push({ key: k, at: Number(k.slice(PREFIX.length)), bytes: bytes(k, value) })
      total += bytes(k, value)
    }
    old.sort(function (a, b) {
      return a.at - b.at
    })
    while (total > CAP_BYTES && old.length) {
      var oldest = old.shift()
      store.removeItem(oldest.key)
      total -= oldest.bytes
    }
    store.setItem(key, html)
    return true
  } catch (error) {
    log('storage hoarding skipped: ' + (error && error.message))
    return false
  }
}
function startStorageHoarding() {
  window.__LASTRO_AFTER_PAINT__ = hoard
}
module.exports = { startStorageHoarding, hoard, PREFIX, CAP_BYTES }
