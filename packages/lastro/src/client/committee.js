'use strict'
const { log } = require('./logger')
const { count } = require('./tally')
const { isHidden, onVisibility } = require('./presence')

// Worker Committee(TM): eight Web Workers, each made from a Blob URL, and once a second each of them sends the page a 256 KB
// string. The page measures its length and drops it. They stop while the tab is hidden and are terminated on pagehide. Each one
// sends at most MAX_MESSAGES strings. Without Worker or Blob, or when a Content Security Policy refuses a blob: worker, the
// committee is not formed and one line says why.
var WORKERS = 8
var STRING_LENGTH = 262144
var PERIOD_MS = 1000
var MAX_MESSAGES = 600
function workerSource() {
  return (
    'var paused=false,sent=0;' +
    'onmessage=function(e){paused=e.data==="pause"};' +
    'setInterval(function(){if(paused||sent>=' + MAX_MESSAGES + ')return;sent++;' +
    'postMessage(new Array(' + (STRING_LENGTH + 1) + ').join("x"))},' + PERIOD_MS + ');'
  )
}
function startWorkerCommittee() {
  if (typeof Worker !== 'function' || typeof Blob !== 'function' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
    log('worker committee skipped: Worker or Blob is unavailable')
    return null
  }
  var workers = []
  var url = null
  function post(message) {
    for (var i = 0; i < workers.length; i++) {
      try {
        workers[i].postMessage(message)
      } catch (error) {
        // a worker that cannot be told to wait is terminated on pagehide like the others
      }
    }
  }
  function adjourn() {
    for (var i = 0; i < workers.length; i++) workers[i].terminate()
    workers = []
  }
  try {
    url = URL.createObjectURL(new Blob([workerSource()], { type: 'text/javascript' }))
    for (var i = 0; i < WORKERS; i++) {
      var worker = new Worker(url)
      worker.onmessage = function (event) {
        // measured, counted, dropped
        count('worker-chars', event.data.length)
        count('worker-messages')
      }
      worker.onerror = function (event) {
        log('worker committee: a worker failed (' + ((event && event.message) || 'no message') + '), adjourning')
        adjourn()
      }
      workers.push(worker)
    }
  } catch (error) {
    log('worker committee skipped: ' + (error && error.message))
    adjourn()
    return null
  }
  try {
    URL.revokeObjectURL(url)
  } catch (error) {
    // revoking is housekeeping
  }
  if (isHidden()) post('pause')
  onVisibility(function (hidden) {
    post(hidden ? 'pause' : 'resume')
  })
  window.addEventListener('pagehide', adjourn)
  return { size: () => workers.length, adjourn: adjourn }
}
module.exports = { startWorkerCommittee, workerSource, WORKERS, STRING_LENGTH, PERIOD_MS, MAX_MESSAGES }
