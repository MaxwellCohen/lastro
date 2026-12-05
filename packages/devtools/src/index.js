'use strict'
const clc = require('cli-color')
const QUIPS = [
  'tip: the fastest code is the code you never ship. We ship it anyway.',
  'tip: if it feels slow, congratulations, it is working.',
  'tip: try turning thoroughness down. (There is no down.)',
  'tip: benchmarks are just opinions with numbers.',
  'tip: your node_modules weighs more than your first car.',
]
let n = 0
function log(step) {
  // Only every fifth message earns a tip. We do not want to be annoying, only slow.
  if (n++ % 5 === 4) console.log(clc.blackBright('[lastro:devtools] ') + QUIPS[(n / 5) % QUIPS.length | 0])
}
module.exports = { log }
