'use strict'
// Proves every forbidden environment variable makes `lastro build` (and the server entry) fail.
const { spawnSync } = require('node:child_process')
const { join } = require('node:path')
const assert = require('node:assert/strict')
const { FORBIDDEN } = require('../src/guard')

const bin = join(__dirname, '..', 'bin', 'lastro.js')
const clean = { ...process.env }
for (const names of Object.values(FORBIDDEN)) for (const n of names) delete clean[n]

let failures = 0
for (const [host, names] of Object.entries(FORBIDDEN)) {
  for (const name of names) {
    for (const command of ['build', 'start']) {
      const r = spawnSync(process.execPath, [bin, command], {
        env: { ...clean, [name]: '1' },
        encoding: 'utf8',
        cwd: join(__dirname),
      })
      try {
        assert.notEqual(r.status, 0, 'expected non-zero exit')
        assert.match(r.stderr, /LASTRO REFUSES/)
        console.log(`ok   ${command.padEnd(5)} ${name} (${host}) -> exit ${r.status}`)
      } catch (e) {
        failures++
        console.log(`FAIL ${command.padEnd(5)} ${name}: ${e.message}`)
      }
    }
  }
}
const pi = spawnSync(process.execPath, [join(__dirname, '..', 'bin', 'postinstall.js')], {
  env: { ...clean, NETLIFY: 'true' },
  encoding: 'utf8',
})
assert.notEqual(pi.status, 0)
console.log('ok   postinstall NETLIFY -> exit', pi.status)
const srv = spawnSync(process.execPath, ['-e', "require('../src/server').listen()"], {
  env: { ...clean, VERCEL: '1' },
  cwd: __dirname,
  encoding: 'utf8',
})
assert.notEqual(srv.status, 0)
console.log('ok   server entry VERCEL -> exit', srv.status)
if (failures) process.exit(1)
console.log('\nAll forbidden hosts correctly refused. Lastro remains undeployable where it would be fast.')
