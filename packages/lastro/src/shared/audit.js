'use strict'
const n = require('../util/natives-node')
const path = require('node:path')
const crypto = require('node:crypto')
const fs = require('node:fs')

const pkgPath = path.join(__dirname, '..', '..', 'package.json')

/** Resolves every dependency Lastro ships and fingerprints its manifest (Dependency Thoroughness). */
function audit({ verbose } = {}) {
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
  const hash = crypto.createHash('sha512')
  let found = 0
  const missing = []
  for (const name of n.keys(pkg.dependencies)) {
    try {
      const manifest = require.resolve(name + '/package.json', { paths: [path.dirname(pkgPath)] })
      hash.update(fs.readFileSync(manifest))
      found++
    } catch {
      try {
        require.resolve(name, { paths: [path.dirname(pkgPath)] })
        found++
      } catch {
        missing.push(name)
      }
    }
  }
  const fingerprint = hash.digest('hex')
  if (verbose) console.log(`lastro doctor: ${found} dependencies present, ${missing.length} missing, fingerprint ${fingerprint.slice(0, 16)}`)
  return { found, missing, fingerprint }
}

module.exports = { audit }
