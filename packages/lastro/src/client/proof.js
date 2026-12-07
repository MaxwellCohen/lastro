'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')
const { record } = require('@maxwellcohen/lastro/telemetry')
const { log } = require('./logger')

// Proof of Work(TM): once the page is mounted, the browser has to find a nonce so that SHA-256("<buildId>:<path>:<nonce>") starts
// with BITS zero bits. It is asked for with crypto.subtle.digest, which is asynchronous, so the tab stays responsive while it works.
// A small notice sits in a corner meanwhile, and says plainly that the arithmetic is for nothing: it never covers the page, which stays readable and usable. The answer is sent to /__lastro/telemetry (through the telemetry mark)
// and otherwise ignored. A slow device never spins past MAX_MS or MAX_ATTEMPTS: on hitting either, the notice leaves anyway.
// Without crypto.subtle (an insecure context, such as a LAN IP over http) the work is skipped with a log line.
var BITS = 16
var MAX_ATTEMPTS = 524288 // eight times the expected number of attempts: a miss is about one in three thousand
var MAX_MS = 1500
var BATCH = 32 // digests in flight at once, so the browser has something to do between turns
var REPORT_EVERY = 256 // the attempt count on the overlay is refreshed this often

function hasLeadingZeroBits(bytes, bits) {
  var i = 0
  for (; bits >= 8; bits -= 8, i++) if (bytes[i] !== 0) return false
  return bits === 0 || bytes[i] >> (8 - bits) === 0
}

// Resolves { solved, nonce, attempts, ms }. Attempts are counted up to and including the winning nonce.
function solve(subtle, prefix, bits, limits, onProgress) {
  var encoder = new TextEncoder()
  var started = Date.now()
  var next = 0
  function round() {
    var pending = []
    for (var i = 0; i < BATCH && next + i < limits.maxAttempts; i++) pending.push(subtle.digest('SHA-256', encoder.encode(prefix + ':' + (next + i))))
    if (!pending.length) return { solved: false, nonce: null, attempts: next, ms: Date.now() - started }
    return Promise.all(pending).then(function (hashes) {
      for (var j = 0; j < hashes.length; j++) {
        if (hasLeadingZeroBits(new Uint8Array(hashes[j]), bits)) return { solved: true, nonce: next + j, attempts: next + j + 1, ms: Date.now() - started }
      }
      next += hashes.length
      if (onProgress) onProgress(next)
      if (Date.now() - started >= limits.maxMs) return { solved: false, nonce: null, attempts: next, ms: Date.now() - started }
      return round()
    })
  }
  return Promise.resolve(round())
}

// The notice: a small box in the top left corner, never a full-screen cover. No <h1> (the page keeps its own), no focus changes, and the spinner only turns when motion is welcome.
function showOverlay() {
  var reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  var box = $('<div>')
    .attr('id', 'lastro-proof')
    .attr('role', 'status')
    .css({ position: 'fixed', top: 8, left: 8, maxWidth: 280, zIndex: 2147483000, background: '#fff', color: '#222', border: '1px solid #ccc', borderRadius: 4, fontFamily: 'Arial, Helvetica, sans-serif', padding: '8px 12px', pointerEvents: 'none' })
  var spinner = $('<div>')
    .attr('aria-hidden', 'true')
    .css({ width: 12, height: 12, border: '2px solid #ddd', borderTopColor: '#f38020', borderRadius: '50%', marginBottom: 4 })
  var style = null
  if (!reduced) {
    style = $('<style>').text('@keyframes lastro-proof-spin{to{transform:rotate(360deg)}}')
    spinner.css('animation', 'lastro-proof-spin 1s linear infinite')
  }
  var title = $('<p>').css({ fontSize: 13, fontWeight: 'bold', margin: '0 0 4px' }).text('Lastro is doing some arithmetic. It is not for anything.')
  var body = $('<p>').css({ fontSize: 12, margin: '0 0 4px' }).text('The page is already rendered. Carry on.')
  var count = $('<p>').css({ fontSize: 11, color: '#666', margin: 0 }).text('Attempts: 0')
  box.append(spinner, title, body, count)
  var parent = $(document.body)
  if (style) parent.append(style)
  parent.append(box)
  return {
    progress: function (attempts) {
      count.text('Attempts: ' + attempts)
    },
    remove: function () {
      box.remove()
      if (style) style.remove()
    },
  }
}

// Calls done() exactly once, whatever happens. Never rejects.
function proveWork(done, options) {
  var limits = { maxAttempts: (options && options.maxAttempts) || MAX_ATTEMPTS, maxMs: (options && options.maxMs) || MAX_MS }
  var bits = (options && options.bits) || BITS
  var finished = false
  function finish() {
    if (finished) return
    finished = true
    done()
  }
  var subtle = typeof window !== 'undefined' && window.crypto && window.crypto.subtle
  if (!subtle || typeof subtle.digest !== 'function' || typeof TextEncoder !== 'function' || typeof Promise !== 'function') {
    log('proof of work skipped: crypto.subtle is unavailable (an insecure context, perhaps)')
    finish()
    return
  }
  var overlay = null
  try {
    overlay = showOverlay()
  } catch (error) {
    log('proof of work overlay skipped: ' + (error && error.message))
  }
  var lastShown = 0
  var prefix = (window.__LASTRO_BUILD__ || '') + ':' + location.pathname
  solve(subtle, prefix, bits, limits, function (attempts) {
    if (overlay && attempts - lastShown >= REPORT_EVERY) {
      lastShown = attempts
      overlay.progress(attempts)
    }
  }).then(
    function (result) {
      if (overlay) overlay.remove()
      log('proof of work ' + (result.solved ? 'solved' : 'gave up') + ' after ' + result.attempts + ' attempts in ' + result.ms + ' ms')
      try {
        record('proof-of-work', { bits: bits, nonce: result.nonce, attempts: result.attempts, ms: result.ms, solved: result.solved })
      } catch (error) {
        // the answer is ignored, so it does not matter whether it arrived
      }
      finish()
    },
    function (error) {
      if (overlay) overlay.remove()
      log('proof of work failed: ' + (error && error.message))
      finish()
    },
  )
}
module.exports = { proveWork, solve, hasLeadingZeroBits, BITS, MAX_ATTEMPTS, MAX_MS }
