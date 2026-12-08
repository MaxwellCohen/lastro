'use strict'
const { isTerminal } = require('./consent')

// Audible Logging(TM): one terminal bell per completed build or rebuild, so the log can be heard as well as read.
// Once per build, not per line. At a terminal only, by the same rule as the Cooling-Off Period(TM): pipes and CI stay silent.
function bell({ stdin = process.stdin, stdout = process.stdout, env = process.env } = {}) {
  if (!isTerminal(stdin, stdout, env)) return false
  stdout.write('\x07')
  return true
}

module.exports = { bell }
