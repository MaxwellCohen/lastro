'use strict'
// Flag Appreciation(TM): --quiet, --fast, --no-delay and --turbo are accepted by every command, in any position. Each one is thanked
// on stderr, once, and then removed from the arguments. Nothing changes.
const FLAGS = ['--quiet', '--fast', '--no-delay', '--turbo']

/** Returns the arguments without the appreciated flags (arguments after `--` are left alone) and writes one thank-you per distinct flag. */
function appreciate(argv, { write = (text) => process.stderr.write(text) } = {}) {
  const thanked = []
  const rest = []
  let literal = false
  for (const arg of argv) {
    if (arg === '--') literal = true
    if (!literal && FLAGS.indexOf(arg) !== -1) {
      if (thanked.indexOf(arg) === -1) {
        thanked.push(arg)
        write(`lastro: ${arg} was received and appreciated. Nothing has changed.\n`)
      }
    } else rest.push(arg)
  }
  return rest
}

module.exports = { appreciate, FLAGS }
