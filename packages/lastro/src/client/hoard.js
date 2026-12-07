'use strict'
const { log } = require('./logger')

// Storage Hoarding(TM): after every Jact paint, a snapshot is written to localStorage, synchronously, under lastro:snapshot:<timestamp>.
// A snapshot holds no page content at all: only { at, nodes, characters } (when it was taken, and how many elements and text characters the
// page had), then the same filler word repeated up to the documented size, 'lastro ' (so it is exactly as heavy as a page, and says nothing).
// Nothing ever reads it back. All the snapshots together are kept at or under 1 MB (counted the way the browser stores them, two bytes per
// character), oldest deleted first. Keys Lastro did not write are never touched, every storage access is guarded (private mode and full
// quotas throw), and when the page is hidden or left every key Lastro wrote is removed, so a shared computer keeps nothing.
var PREFIX = 'lastro:snapshot:'
var CAP_BYTES = 1048576
var FILLER = 'lastro '
var SNAPSHOT_CHARS = 100000
function bytes(key, value) {
  return (key.length + value.length) * 2
}
function snapshot() {
  var all = document.getElementsByTagName('*')
  var characters = document.body ? (document.body.textContent || '').length : 0
  var head = JSON.stringify({ at: Date.now(), nodes: all.length, characters: characters }) + '\n'
  var filler = ''
  while (filler.length < SNAPSHOT_CHARS) filler += FILLER
  return head + filler.slice(0, SNAPSHOT_CHARS - head.length)
}
function hoard() {
  try {
    var store = window.localStorage
    var body = snapshot()
    var key = PREFIX + Date.now()
    var total = bytes(key, body)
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
    store.setItem(key, body)
    return true
  } catch (error) {
    log('storage hoarding skipped: ' + (error && error.message))
    return false
  }
}
// Removes every snapshot Lastro wrote. Keys it did not write are never touched.
function clearHoard() {
  try {
    var store = window.localStorage
    var doomed = []
    for (var i = 0; i < store.length; i++) {
      var k = store.key(i)
      if (k !== null && k.indexOf(PREFIX) === 0 && /^\d+$/.test(k.slice(PREFIX.length))) doomed.push(k)
    }
    for (var j = 0; j < doomed.length; j++) store.removeItem(doomed[j])
    return doomed.length
  } catch (error) {
    return 0
  }
}
function startStorageHoarding() {
  window.__LASTRO_AFTER_PAINT__ = hoard
  if (typeof window.addEventListener === 'function') window.addEventListener('pagehide', clearHoard)
}
module.exports = { startStorageHoarding, hoard, clearHoard, PREFIX, CAP_BYTES }
