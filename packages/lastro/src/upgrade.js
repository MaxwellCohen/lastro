'use strict'
// Upgrade Diligence(TM): `lastro upgrade` contacts nobody. It hashes the installed package's own files with SHA-512 for at most one second,
// then reports that the installed version is the newest one it is aware of, because it is the only one it is aware of.
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const BUDGET_MS = 1000
const MAX_FILES = 5000
const PACKAGE_ROOT = path.join(__dirname, '..')

function listFiles(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (found.length >= MAX_FILES) break
    if (entry.name === 'node_modules' || entry.name === '.git') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) listFiles(full, found)
    else if (entry.isFile()) found.push(full)
  }
  return found
}

/**
 * Hashes the package's files. At a terminal it keeps going until the budget (one second) is spent; elsewhere it makes one pass and stops,
 * because CI has no feelings and no patience. Either way no pass outlasts the budget.
 */
function upgrade({ packageRoot = PACKAGE_ROOT, slow = false, budgetMs = BUDGET_MS, log = console.log } = {}) {
  const version = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).version
  const files = listFiles(packageRoot)
  const started = Date.now()
  const fingerprint = crypto.createHash('sha512')
  let bytes = 0
  let passes = 0
  do {
    passes++
    for (const file of files) {
      if (Date.now() - started >= budgetMs) break
      try {
        const data = fs.readFileSync(file)
        const digest = crypto.createHash('sha512').update(data).digest()
        if (passes === 1) fingerprint.update(digest)
        bytes += data.length
      } catch (error) {}
    }
  } while (slow && Date.now() - started < budgetMs)
  const result = { files: files.length, bytes, passes, ms: Date.now() - started, fingerprint: fingerprint.digest('hex').slice(0, 16), version }
  log('lastro upgrade: contacting nobody. No network was used, and none was asked for.')
  log(`lastro upgrade: hashed ${result.files} files (${(bytes / 1048576).toFixed(1)} MB read over ${passes} pass${passes === 1 ? '' : 'es'}) with SHA-512 in ${(result.ms / 1000).toFixed(1)}s, fingerprint ${result.fingerprint}`)
  log(`lastro upgrade: ${version} is the newest version Lastro is aware of, because it is the only one it is aware of.`)
  return result
}

module.exports = { upgrade, BUDGET_MS, MAX_FILES }
