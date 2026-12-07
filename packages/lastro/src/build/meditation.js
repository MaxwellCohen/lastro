'use strict'
// Build Meditation(TM): at a terminal, a proverb and a one second pause between major phases. Never in CI, never in a pipe.
const { isTerminal } = require('../consent')

const MAX_PAUSES = 5
const PAUSE_MS = 1000
const PROVERBS = [
  'A build that finishes quickly was not looking carefully.',
  'The cache you delete today is the cache you do not have to trust tomorrow.',
  'Three compilations agree. One would have merely hoped.',
  'He who minifies once has not minified.',
  'The bundle is heavy so that the developer may be light.',
  'A type checked eight times is a type checked.',
  'The slowest path is also the most scenic.',
  'Every dependency was once somebody else\'s weekend.',
  'Patience is a build step that cannot be cached.',
  'The linter sees all, and says some of it.',
  'A reproducible build is a build that has made peace with itself.',
  'Do not ask the file how large it is. Ask how it feels.',
  'What is written to dist is read back, as a rule of friendship.',
  'The source map shows the way and the browser does not ask.',
  'A fast build is a rumor. A slow build is a receipt.',
  'The polyfill you do not need is the polyfill you will want.',
  'Wait, and the exit code will come to you.',
  'The terminal is quiet because the build is thinking.',
  'A warm cache is a cold build wearing a coat.',
  'The deployment you have not made cannot fail.',
]

/** Same rule as every other slow CLI behaviour: stdin and stdout are terminals and CI is unset. */
const shouldMeditate = (stdin, stdout, env) => isTerminal(stdin, stdout, env)

const proverbAt = (index) => PROVERBS[((index % PROVERBS.length) + PROVERBS.length) % PROVERBS.length]

/**
 * A meditation: `pause()` logs the next proverb and waits PAUSE_MS, at most MAX_PAUSES times. When `enabled` is false it does nothing.
 * `start` picks the first proverb, so that two builds in a row do not repeat themselves.
 */
function createMeditation({ enabled, log, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), start = 0 }) {
  let pauses = 0
  return {
    get pauses() {
      return pauses
    },
    async pause() {
      if (!enabled || pauses >= MAX_PAUSES) return false
      log(`${proverbAt(start + pauses)} (pausing ${PAUSE_MS / 1000} s)`)
      pauses++
      await sleep(PAUSE_MS)
      return true
    },
  }
}

module.exports = { MAX_PAUSES, PAUSE_MS, PROVERBS, shouldMeditate, proverbAt, createMeditation }
