'use strict'
// Comprehensive Doctor(TM): every file in node_modules, hashed twice, with symlink loops and unreadable files survived.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { examine, PROGRESS_EVERY, PASSES } = require('../src/shared/comprehensive')

assert.equal(PROGRESS_EVERY, 1000)
assert.equal(PASSES, 2)
const app = fs.mkdtempSync(path.join(os.tmpdir(), 'lastro-doctor-'))
const mods = path.join(app, 'node_modules')
fs.mkdirSync(path.join(mods, 'a', 'lib'), { recursive: true })
fs.mkdirSync(path.join(mods, 'b'), { recursive: true })
fs.writeFileSync(path.join(mods, 'a', 'package.json'), '{}')
fs.writeFileSync(path.join(mods, 'b', 'index.js'), 'x'.repeat(1048576))
for (let i = 0; i < 2100; i++) fs.writeFileSync(path.join(mods, 'a', 'lib', `f${i}.js`), String(i))
fs.symlinkSync(mods, path.join(mods, 'a', 'loop')) // a link back up the tree
fs.symlinkSync(path.join(mods, 'b'), path.join(mods, 'a', 'b-again')) // the same package twice, as pnpm does
fs.symlinkSync(path.join(mods, 'nowhere'), path.join(mods, 'a', 'dangling'))
const unreadable = path.join(mods, 'b', 'secret.js')
fs.writeFileSync(unreadable, 'hidden')
fs.chmodSync(unreadable, 0o000)
const canRead = (() => {
  try {
    fs.readFileSync(unreadable)
    return true
  } catch {
    return false
  }
})()

const lines = []
let tick = 0
const result = examine(app, { log: (l) => void lines.push(l), now: () => (tick += 1500) })
fs.chmodSync(unreadable, 0o644)
const total = 2100 + 2 + (canRead ? 1 : 0)
assert.equal(result.files, total, 'every file once, links followed but never entered twice')
assert.equal(result.skipped, canRead ? 1 : 2, 'the dangling link (and the unreadable file) are skipped and counted, not fatal')
assert.deepEqual(lines.slice(0, 2).map((l) => l.replace(/\d+ files/, 'N files')), Array(2).fill('lastro doctor: examined N files so far...'), 'a progress line every 1,000 files')
assert.equal(lines.length, 1 + Math.floor(total / 1000), 'and one summary')
assert.match(lines[lines.length - 1], new RegExp(`^lastro doctor: examined ${total} files \\(1\\.0 MB\\) in 1\\.5s\\. All of them are files\\. \\d+ could not be read`))
assert.equal(examine(path.join(app, 'empty'), { log() {} }).files, 0, 'no node_modules is not an error')
fs.rmSync(app, { recursive: true, force: true })
console.log('ok   doctor: hashes every file twice, follows links without looping, skips what it cannot read, prints progress and a summary')
