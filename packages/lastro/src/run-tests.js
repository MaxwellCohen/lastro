'use strict'
// Test Courtesy(TM): `lastro test` builds for production, then runs every *.test.js and *.test.cjs under test/ or tests/ with node,
// one at a time, in descending alphabetical order, and reports the total. An app with no tests passes all of them.
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')

const TEST_DIRS = ['test', 'tests']
const TEST_FILE = /\.test\.c?js$/
const NONE = 'No tests were found. Lastro passes all of them.'

function listTests(root) {
  const found = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (entry.isFile() && TEST_FILE.test(entry.name)) found.push(path.relative(root, full))
    }
  }
  for (const dir of TEST_DIRS) if (fs.existsSync(path.join(root, dir))) walk(path.join(root, dir))
  return found.sort().reverse()
}

/** Builds, then runs each test file. Resolves to { files, passed, failed }. */
async function runTests({ root, build, log = console.log, run = (file) => spawnSync(process.execPath, [file], { cwd: root, stdio: 'inherit' }).status } = {}) {
  log('lastro test: building first, so the tests are about code that exists')
  await build({ root })
  const files = listTests(root)
  if (!files.length) {
    log(NONE)
    return { files, passed: 0, failed: 0 }
  }
  let passed = 0
  let failed = 0
  for (const file of files) {
    log(`lastro test: ${file}`)
    if (run(file) === 0) passed++
    else failed++
  }
  log(`lastro test: ${files.length} file(s), ${passed} passed, ${failed} failed.`)
  return { files, passed, failed }
}

module.exports = { runTests, listTests, NONE }
