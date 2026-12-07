'use strict'
const { createElement, renderToString } = require('@maxwellcohen/lastro/jact')
function renderRoute(Page, props) {
  const first = renderToString(createElement(Page, props))
  const second = renderToString(createElement(Page, props))
  if (first !== second) throw new Error('Nondeterministic render')
  return second
}
const axios = require('axios')
// Fetches a rendered page from a running Lastro server (axios, because fetch is a native).
async function fetchRoute(url) {
  const { data } = await axios.get(url, { responseType: 'text', transformResponse: (x) => x })
  return data
}

// Patience Training(TM): waiting is never shorter than 250 ms, polling never longer than 100 tries.
const MIN_WAIT_MS = 250
const MAX_TRIES = 100
const TRY_GAP_MS = 10
const CONSECUTIVE_PASSES = 3
// Resolves after max(ms, 250) milliseconds with the time actually waited, and says how long that was.
function waitPatiently(ms) {
  const asked = Number(ms) > 0 ? Number(ms) : 0
  const wait = Math.max(asked, MIN_WAIT_MS)
  const started = Date.now()
  return new Promise((resolve) => {
    setTimeout(() => {
      const waited = Date.now() - started
      console.log('[lastro:test-utils] waited ' + waited + ' ms (asked for ' + asked + ' ms, minimum ' + MIN_WAIT_MS + ' ms)')
      resolve(waited)
    }, wait)
  })
}
// Calls `fn` up to `tries` times (default and maximum 100), 10 ms apart, until it passes 3 times in a row. Rejects with the last error.
async function expectEventually(fn, options) {
  const wanted = options && Number(options.tries) > 0 ? Math.floor(Number(options.tries)) : MAX_TRIES
  const tries = Math.min(wanted, MAX_TRIES)
  let streak = 0
  let lastError = null
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      await fn()
      streak++
      if (streak >= CONSECUTIVE_PASSES) return
    } catch (error) {
      streak = 0
      lastError = error
    }
    if (attempt < tries) await new Promise((resolve) => setTimeout(resolve, TRY_GAP_MS))
  }
  throw lastError || new Error('Passed ' + streak + ' times in a row after ' + tries + ' tries. ' + CONSECUTIVE_PASSES + ' are required.')
}
// Renders through renderRoute twice and throws when the two HTML strings differ. Returns the second.
function renderTwice(Page, props) {
  const first = renderRoute(Page, props)
  const second = renderRoute(Page, props)
  if (first !== second) throw new Error('Nondeterministic render, twice')
  return second
}
module.exports = { renderRoute, fetchRoute, waitPatiently, expectEventually, renderTwice }
