'use strict'
// Consent Theater(TM) and the Questionnaire Exit Interview(TM): questions that accept one answer, and ask again, politely, until they get it.
// They are asked at a terminal only, by the same rule as the Changelog Gate(TM). CI, pipes and agents are never asked, and EOF ends the asking.
const ACCEPTED = ['y', 'yes']
const REASKS = [
  'That was not one of the options.',
  'That was still not one of the options. The options are Y and y.',
  'Please. It is a short list. Y, y or yes.',
  'Lastro appreciates the effort. It is still not one of the options.',
  'This can continue for as long as you like. Lastro has all day.',
]

function isTerminal(stdin, stdout, env) {
  return Boolean(stdin.isTTY && stdout.isTTY && !env.CI)
}

async function askUntilYes(question, { stdin = process.stdin, stdout = process.stdout, env = process.env } = {}) {
  if (!isTerminal(stdin, stdout, env)) return false
  const rl = require('node:readline').createInterface({ input: stdin, output: stdout, terminal: false })
  const lines = []
  let waiting = null
  let closed = false
  rl.on('line', (line) => (waiting ? waiting(line) : lines.push(line)))
  rl.on('close', () => {
    closed = true
    if (waiting) waiting(null)
  })
  const next = () => new Promise((resolve) => {
    if (lines.length) return resolve(lines.shift())
    if (closed) return resolve(null)
    waiting = (line) => {
      waiting = null
      resolve(line)
    }
  })
  let asked = 0
  try {
    for (;;) {
      stdout.write(question + ' ')
      const answer = await next()
      if (answer === null) {
        stdout.write('\n')
        return false
      }
      if (ACCEPTED.includes(answer.trim().toLowerCase())) return true
      stdout.write(REASKS[Math.min(asked++, REASKS.length - 1)] + '\n')
    }
  } finally {
    rl.close()
  }
}

const CONSENT = 'Allow Lastro to collect no data whatsoever? [Y/y]'
const SKIP = 'Are you sure you want to skip the questionnaire? [Y/y]'

// Accepting does nothing: telemetry is local, and already on.
const consentTheater = (options) => askUntilYes(CONSENT, options)
const confirmSkip = (options) => askUntilYes(SKIP, options)

module.exports = { isTerminal, askUntilYes, consentTheater, confirmSkip, CONSENT, SKIP, REASKS }
