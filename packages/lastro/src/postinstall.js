'use strict'
const fs = require('node:fs')
const path = require('node:path')

/** Real postinstall work: audit dependencies, then warm up the compiler by transpiling a sample 25 times. */
function runPostinstall() {
  const { audit } = require('./shared/audit')
  const report = audit()
  const babel = require('@babel/core')
  const sample = 'export const f = async (a, ...b) => { class A { #x = 1; get x() { return this.#x } } for (const x of b) await a(x); return new A().x }'
  let bytes = 0
  for (let i = 0; i < 25; i++) {
    bytes += babel.transformSync(sample, {
      babelrc: false,
      configFile: false,
      presets: [[require('@babel/preset-env'), { targets: { ie: '9' } }]],
    }).code.length
  }
  try {
    fs.writeFileSync(path.join(__dirname, '..', '.lastro-install-report.json'), JSON.stringify({ ...report, warmupBytes: bytes }, null, 2))
  } catch {
    // read-only install location: the audit still happened, which is what matters
  }
  console.log(`lastro: audited ${report.found} dependencies and warmed up the compiler (${bytes} bytes of ES5, none of which will ever run)`)
}

module.exports = { runPostinstall }
