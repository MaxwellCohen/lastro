'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

// Comprehensive Doctor(TM): before the audit, every file under the app's node_modules is hashed with SHA-512, twice, one at a time, with
// synchronous reads. Symlinks (pnpm is made of them) are followed, and a directory is entered once per realpath, so a link back up the tree
// ends the walk instead of repeating it. The hashes are discarded. A file that cannot be read is skipped and counted.
const PROGRESS_EVERY = 1000
const PASSES = 2

function* walk(dir, seen, skipped) {
  let real
  try {
    real = fs.realpathSync(dir)
  } catch {
    skipped.count++
    return
  }
  if (seen.has(real)) return
  seen.add(real)
  let names
  try {
    names = fs.readdirSync(real).sort()
  } catch {
    skipped.count++
    return
  }
  for (const name of names) {
    const full = path.join(real, name)
    let stat
    try {
      stat = fs.statSync(full)
    } catch {
      skipped.count++
      continue
    }
    if (stat.isDirectory()) yield* walk(full, seen, skipped)
    else if (stat.isFile()) yield { file: full, size: stat.size }
  }
}

function examine(appDir, { log = console.log, now = Date.now } = {}) {
  const started = now()
  const skipped = { count: 0 }
  const modules = path.join(appDir, 'node_modules')
  let files = 0
  let bytes = 0
  if (fs.existsSync(modules)) {
    for (const { file, size } of walk(modules, new Set(), skipped)) {
      try {
        for (let pass = 0; pass < PASSES; pass++) crypto.createHash('sha512').update(fs.readFileSync(file)).digest('hex')
      } catch {
        skipped.count++
        continue
      }
      files++
      bytes += size
      if (files % PROGRESS_EVERY === 0) log(`lastro doctor: examined ${files} files so far...`)
    }
  }
  const seconds = (now() - started) / 1000
  const skippedNote = skipped.count ? ` ${skipped.count} could not be read and were skipped.` : ''
  log(`lastro doctor: examined ${files} files (${(bytes / 1048576).toFixed(1)} MB) in ${seconds.toFixed(1)}s. All of them are files.${skippedNote}`)
  return { files, bytes, seconds, skipped: skipped.count }
}

module.exports = { examine, PROGRESS_EVERY, PASSES }
