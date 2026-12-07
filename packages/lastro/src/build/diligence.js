'use strict'
// Build diligence: Triple Compilation(TM), Minifier Rounds(TM), Dist Verification(TM), Licence Reading(TM) and Source Map Abundance(TM).
// Everything here is a pure function or takes its filesystem as an argument, so the tests do not need a build.
const n = require('../util/natives-node')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const ROUNDS = 3
const MAX_PACKAGES = 2000
const MAX_LICENCE_BYTES = 64 * 1024
const LICENCE_NAME = /^licen[cs]e([.-].+)?$/i
const MAP_COMMENT = /\n?\/\/# sourceMappingURL=data:application\/json[^\n]*\s*$/
const MAP_DATA = /\/\/# sourceMappingURL=data:application\/json;(?:charset=[\w-]+;)?base64,([A-Za-z0-9+/=]+)\s*$/

const sha512 = (buffer) => crypto.createHash('sha512').update(buffer).digest('hex')

// Minifier Rounds(TM)

/** The code without its inline source map, so that two rounds can be compared by what they do. */
const stripInlineMap = (code) => code.replace(MAP_COMMENT, '')

/**
 * Minifies `code` ROUNDS times, feeding each round's output to the next. `minify(code)` resolves to { code }.
 * Round 2 equal to round 3 means a fixed point: round 3 ships. Anything else ships round 1, and the caller says so.
 */
async function minifyRounds(code, minify) {
  const rounds = []
  let input = code
  for (let i = 0; i < ROUNDS; i++) {
    const out = await minify(input)
    rounds.push(out.code)
    input = out.code
  }
  const fixedPoint = stripInlineMap(rounds[1]) === stripInlineMap(rounds[2])
  return { code: fixedPoint ? rounds[2] : rounds[0], fixedPoint, rounds: ROUNDS }
}

// Triple Compilation(TM)

/**
 * A compile's outputs without their order: sorted by source file, dependencies named by file instead of by id.
 * Module ids and file names are handed out in visiting order, which is the one thing the third compile changes.
 */
function normalizeOutputs(outputs) {
  const fileOf = new Map(outputs.map((o) => [o.id, o.file]))
  return outputs
    .map((o) => ({
      file: o.file,
      code: o.code,
      deps: Object.keys(o.deps)
        .sort()
        .map((spec) => [spec, fileOf.get(o.deps[spec]) || o.deps[spec]]),
    }))
    .sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0))
}

/** The files whose compiled output differs between two compiles, after normalising order. Empty means the compiles agree. */
function compareCompiles(a, b) {
  const left = new Map(normalizeOutputs(a).map((o) => [o.file, JSON.stringify(o)]))
  const right = new Map(normalizeOutputs(b).map((o) => [o.file, JSON.stringify(o)]))
  const differing = []
  for (const [file, json] of left) if (right.get(file) !== json) differing.push(file)
  for (const file of right.keys()) if (!left.has(file)) differing.push(file)
  return differing
}

// Source Map Abundance(TM)

/** The map embedded in a module's inline sourceMappingURL comment, as text, or null if there is none. */
function extractInlineMap(code) {
  const match = MAP_DATA.exec(code)
  return match ? Buffer.from(match[1], 'base64').toString('utf8') : null
}

// Dist Verification(TM)

function listFiles(dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...listFiles(full))
    else if (entry.isFile()) files.push(full)
  }
  return files.sort()
}

/**
 * Reads every file under `dir` back twice. Each read is hashed with SHA-512 and compared with `ledger`, which holds the hash
 * of the bytes the build wrote. A file the build copied instead of writing has no ledger entry: its two reads are compared with each other.
 */
function verifyDist(dir, ledger, { readFile = fs.readFileSync } = {}) {
  const files = listFiles(dir)
  const mismatches = []
  for (const file of files) {
    const first = sha512(readFile(file))
    const second = sha512(readFile(file))
    const expected = ledger.has(file) ? ledger.get(file) : first
    if (first !== expected || second !== expected) mismatches.push(file)
  }
  return { count: files.length, mismatches }
}

// Licence Reading(TM)

/** Every node_modules directory the app can resolve from, nearest first. */
function nodeModulesDirs(root) {
  const dirs = []
  for (let dir = root; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules')
    if (fs.existsSync(candidate)) dirs.push(candidate)
    if (path.dirname(dir) === dir) break
  }
  return dirs
}

function packageDirs(modulesDir) {
  const found = []
  let names
  try {
    names = fs.readdirSync(modulesDir)
  } catch {
    return found
  }
  for (const name of names.sort()) {
    if (n.startsWith(name, '.')) continue
    if (n.startsWith(name, '@')) {
      let scoped = []
      try {
        scoped = fs.readdirSync(path.join(modulesDir, name))
      } catch {
        // an unreadable scope has no licences to read
      }
      for (const inner of scoped.sort()) if (!n.startsWith(inner, '.')) found.push(path.join(modulesDir, name, inner))
    } else found.push(path.join(modulesDir, name))
  }
  return found
}

function readHead(file, maxBytes) {
  const fd = fs.openSync(file, 'r')
  try {
    const buffer = Buffer.alloc(maxBytes)
    const bytes = fs.readSync(fd, buffer, 0, maxBytes, 0)
    return buffer.subarray(0, bytes)
  } finally {
    fs.closeSync(fd)
  }
}

/**
 * Reads LICENSE and LICENCE files one level deep in the node_modules directories the app can resolve.
 * At most `maxPackages` packages are visited and at most `maxBytes` of each file are read. Nothing is kept or written.
 */
function readLicences(root, { maxPackages = MAX_PACKAGES, maxBytes = MAX_LICENCE_BYTES } = {}) {
  const seen = new Set()
  let packages = 0
  let licences = 0
  let bytes = 0
  outer: for (const modulesDir of nodeModulesDirs(root)) {
    for (const dir of packageDirs(modulesDir)) {
      let real
      try {
        real = fs.realpathSync(dir)
      } catch {
        continue
      }
      if (seen.has(real)) continue
      if (packages >= maxPackages) break outer
      seen.add(real)
      packages++
      let entries
      try {
        entries = fs.readdirSync(real)
      } catch {
        continue
      }
      for (const entry of entries) {
        if (!LICENCE_NAME.test(entry)) continue
        const file = path.join(real, entry)
        try {
          if (!fs.statSync(file).isFile()) continue
          bytes += readHead(file, maxBytes).length
          licences++
        } catch {
          // a licence that cannot be read is a licence that cannot be disagreed with
        }
      }
    }
  }
  return { packages, licences, bytes }
}

module.exports = {
  ROUNDS,
  MAX_PACKAGES,
  MAX_LICENCE_BYTES,
  sha512,
  stripInlineMap,
  minifyRounds,
  normalizeOutputs,
  compareCompiles,
  extractInlineMap,
  listFiles,
  verifyDist,
  nodeModulesDirs,
  readLicences,
}
