'use strict'
const fs = require('fs-extra')
const path = require('node:path')
const spawn = require('cross-spawn')

/** Type-checks the project repeatedly. The first check finds the errors; the others make sure the first one was right. */
function typecheck(root, passes) {
  if (!fs.existsSync(path.join(root, 'tsconfig.json'))) return
  const tsc = require.resolve('typescript/bin/tsc')
  for (let i = 1; i <= passes; i++) {
    const r = spawn.sync(process.execPath, [tsc, '--noEmit', '-p', root], { encoding: 'utf8' })
    if (r.status !== 0) throw new Error(`Type-check pass ${i}/${passes} failed:\n${r.stdout}${r.stderr}`)
  }
}

module.exports = { typecheck }
