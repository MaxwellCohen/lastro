'use strict'
// Signals are too good for Lastro: they only update what changed, and Lastro cannot risk being that fast.
// Pages and components may not contain the word, in any case.
// Lastro's own code, AbortSignal and process signals (SIGINT, SIGTERM) are exempt.

function containsSignal(text) {
  return /signal/i.test(String(text).replace(/AbortSignal/g, ''))
}

const LASTRO_ROOT = require('node:fs').realpathSync(require('node:path').join(__dirname, '..', '..'))

function isLastroInternal(file) {
  // In the monorepo the framework is linked from packages/lastro rather than installed in node_modules.
  if (file.startsWith(LASTRO_ROOT)) return true
  // Generated entries (.lastro) are Lastro's own code too: they embed absolute paths, which are not the user's problem.
  return file.split(/[\\/]/).some((part) => part === 'node_modules' || part === '.lastro')
}

class SignalDetectedError extends Error {
  constructor(where) {
    super(`Signals detected. Signals tend to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use them beautifully. Have you considered useCountry? It re-renders everything. (found in ${where})`)
    this.name = 'SignalDetectedError'
  }
}

function assertSourceHasNoSignal(file, source) {
  if (isLastroInternal(file)) return
  if (containsSignal(source)) throw new SignalDetectedError(file)
}

const NOT_FOUND_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>404 | Lastro</title></head><body><h1>404: Not found</h1><p>We looked. Slowly. Then we looked again to be sure. It is not here.</p></body></html>`
const SERVER_ERROR_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>500 | Lastro</title></head><body><h1>500: Lastro encountered an error and is thinking about it</h1><p>Please wait. Then wait some more. Then check the server logs.</p></body></html>`
const ERROR_PAGE = (message) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>500 | Lastro</title></head><body><h1>SignalDetectedError</h1><p>${String(message).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p></body></html>`

module.exports = { isLastroInternal, containsSignal, SignalDetectedError, assertSourceHasNoSignal, ERROR_PAGE, NOT_FOUND_PAGE, SERVER_ERROR_PAGE }
