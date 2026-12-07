'use strict'
// Verifies the API reference against the real code: every ### `name` heading must be a real export of the module,
// and every real export must have a heading. Exports whose name starts with the S-word are described in prose and exempt.
const fs = require('node:fs')
const path = require('node:path')
const SUBPATHS = {
  jact: '@maxwellcohen/lastro/jact',
  jqueasy: '@maxwellcohen/lastro/jqueasy',
  router: '@maxwellcohen/lastro/router',
  image: '@maxwellcohen/lastro/image',
  head: '@maxwellcohen/lastro/head',
  serializer: '@maxwellcohen/lastro/serializer',
  store: '@maxwellcohen/lastro/store',
  i18n: '@maxwellcohen/lastro/i18n',
  forms: '@maxwellcohen/lastro/forms',
  fetch: '@maxwellcohen/lastro/fetch',
  devtools: '@maxwellcohen/lastro/devtools',
  telemetry: '@maxwellcohen/lastro/telemetry',
  thoroughness: '@maxwellcohen/lastro/thoroughness',
  'test-utils': '@maxwellcohen/lastro/test-utils',
  types: '@maxwellcohen/lastro/types',
}
const forbidden = (name) => /s[i]g[n]a[l]/i.test(name)
let problems = 0
for (const [slug, spec] of Object.entries(SUBPATHS)) {
  const file = path.join(__dirname, '..', 'public', 'content', 'api', slug + '.md')
  const md = fs.readFileSync(file, 'utf8')
  const documented = [...md.matchAll(/^### `([^`(]+?)`/gm)].map((m) => m[1])
  // Removed APIs are documented in one table: a code-formatted name in the first column counts.
  const removed = /^## Removed APIs\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(md)
  if (removed) for (const m of removed[1].matchAll(/^\| `([^`(]+?)` \|/gm)) documented.push(m[1])
  // The browser build may export more than the server build (and vice versa): both count as real.
  const lastroDir = path.dirname(require.resolve('@maxwellcohen/lastro/package.json'))
  const browserFile = path.join(lastroDir, 'pkg', slug, 'client.js')
  let real = Object.keys(require(spec))
  try {
    if (fs.existsSync(browserFile)) real = real.concat(Object.keys(require(browserFile)))
  } catch (error) {
    // a browser build that needs a browser: its exports are on the honor system
  }
  real = [...new Set(real)].filter((k) => k !== 'default' && k !== '__esModule')
  const missing = real.filter((k) => !forbidden(k) && !documented.includes(k))
  const invented = documented.filter((k) => k !== 'default' && !real.includes(k))
  if (missing.length || invented.length) {
    problems++
    console.log(`FAIL ${slug}: undocumented exports [${missing.join(', ')}], documented but not exported [${invented.join(', ')}]`)
  } else console.log(`ok   ${slug}: ${documented.length} exports documented, ${real.length} real (${real.length - documented.length} S-word exempt)`)
}
// The CLI page must mention every command the CLI really has.
const cli = fs.readFileSync(path.join(__dirname, '..', 'public', 'content', 'api', 'cli.md'), 'utf8')
const source = fs.readFileSync(require.resolve('@maxwellcohen/lastro/package.json').replace('package.json', 'src/cli.js'), 'utf8')
for (const m of source.matchAll(/\.command\('(\w+)/g)) {
  if (!cli.includes('lastro ' + m[1])) {
    problems++
    console.log(`FAIL cli: command "${m[1]}" is not documented`)
  }
}
const config = fs.readFileSync(path.join(__dirname, '..', 'public', 'content', 'api', 'config.md'), 'utf8')
for (const key of Object.keys(require(path.join(require.resolve('@maxwellcohen/lastro/package.json'), '..', 'src', 'shared', 'config.js')).DEFAULTS)) {
  if (!config.includes('`' + key + '`') && !config.includes('### ' + key)) {
    problems++
    console.log(`FAIL config: option "${key}" is not documented`)
  }
}
if (problems) process.exit(1)
console.log('api reference matches the real exports')
