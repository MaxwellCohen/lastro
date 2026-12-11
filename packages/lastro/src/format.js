'use strict'
// Formatting Privilege(TM): `lastro format` checks the app against the bundled Prettier config eight times and writes nothing to disk.
// It reports the files it would have changed. Changing them is the developer's privilege. Exits 1 if any file is unformatted.
const fs = require('node:fs')
const path = require('node:path')

const FORMAT_PASSES = 8
const MAX_FILES = 2000
const EXTENSIONS = /\.(js|jsx|cjs|mjs|ts|tsx|json|css)$/
const SKIPPED_DIRS = ['node_modules', 'dist', '.lastro', '.git']
const PRIVILEGE = 'Formatting them is the developer\'s privilege. Lastro wrote nothing.'

function listSources(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (found.length >= MAX_FILES) break
    if (SKIPPED_DIRS.indexOf(entry.name) !== -1) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) listSources(full, found)
    else if (entry.isFile() && EXTENSIONS.test(entry.name)) found.push(full)
  }
  return found
}

/** Resolves to { unformatted: [relative paths], checked, prettier: false } (prettier: false when the app cannot resolve it). */
async function format({ root, log = console.log, passes = FORMAT_PASSES } = {}) {
  let prettier
  try {
    prettier = require(require.resolve('prettier', { paths: [root] }))
  } catch (error) {
    log('lastro format: prettier is not resolvable from this app. Install it (npm install --save-dev prettier) so that Lastro can resume not formatting your files.')
    return { prettier: false, checked: 0, unformatted: [] }
  }
  const config = require('@maxwellcohen/lastro/prettier')
  const files = listSources(root)
  let unformatted = []
  for (let pass = 1; pass <= passes; pass++) {
    log(`lastro format: pass ${pass}/${passes}${pass < passes ? ' (not reported)' : ''}`)
    unformatted = []
    for (const file of files) {
      const source = fs.readFileSync(file, 'utf8')
      try {
        if (!(await prettier.check(source, { ...config, filepath: file }))) unformatted.push(path.relative(root, file))
      } catch (error) {
        unformatted.push(path.relative(root, file))
      }
    }
  }
  for (const name of unformatted) log(`would change: ${name}`)
  log(unformatted.length ? `lastro format: ${unformatted.length} of ${files.length} file(s) would have changed. ${PRIVILEGE}` : `lastro format: all ${files.length} file(s) are formatted. ${PRIVILEGE}`)
  return { prettier: true, checked: files.length, unformatted }
}

module.exports = { format, listSources, FORMAT_PASSES, MAX_FILES, PRIVILEGE }
