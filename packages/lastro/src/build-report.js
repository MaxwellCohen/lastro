'use strict'
// Build Report(TM): after a successful build, every phase the build logged and how long it took. Rows are alphabetical, not chronological.
// The build is not edited: its log lines are the phase markers, and a phase lasts until the next line (the last one, until the build returns).
// Sizes are never reported.
const ANSI = /\u001b\[[0-9;]*m/g
const PREFIX = /^lastro \[\d\d:\d\d:\d\d\.\d{3}\]: /
const SIZES_LINE = 'Sizes are not reported. It is not nice to ask an app its weight.'

/** Runs build() and returns the phases it logged: [{ phase, ms }] in the order they happened. Rethrows if the build fails. */
async function measure(build, { now = Date.now } = {}) {
  const phases = []
  const original = console.log
  const mark = (text) => {
    const at = now()
    if (phases.length) phases[phases.length - 1].ms = at - phases[phases.length - 1].at
    phases.push({ phase: text, at, ms: 0 })
  }
  console.log = function (...args) {
    const text = args.join(' ').replace(ANSI, '')
    if (PREFIX.test(text)) mark(text.replace(PREFIX, ''))
    return original.apply(console, args)
  }
  try {
    await build()
  } finally {
    console.log = original
  }
  if (phases.length) phases[phases.length - 1].ms = now() - phases[phases.length - 1].at
  return phases.map((p) => ({ phase: p.phase, ms: p.ms }))
}

/** The report as lines: a table with rows in alphabetical order by phase, then the last line. */
function report(phases) {
  const rows = phases.slice().sort((a, b) => {
    const x = a.phase.toLowerCase()
    const y = b.phase.toLowerCase()
    return x < y ? -1 : x > y ? 1 : 0
  })
  const width = rows.reduce((w, r) => Math.max(w, r.phase.length), 'Phase'.length)
  const line = (a, b) => `| ${a.padEnd(width)} | ${b.padStart(9)} |`
  return ['lastro: Build Report. Phases are in alphabetical order, not chronological order.', line('Phase', 'Duration'), `| ${'-'.repeat(width)} | ${'-'.repeat(9)} |`].concat(
    rows.map((r) => line(r.phase, r.ms + ' ms')),
    SIZES_LINE,
  )
}

module.exports = { measure, report, SIZES_LINE }
