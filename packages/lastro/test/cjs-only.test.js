'use strict'
// CommonJS only, everywhere: fails if any ESM syntax appears in Lastro's own sources.
// (User pages in examples/ and apps/ are TypeScript/JSX and are compiled to CommonJS by Babel; they are not Lastro's own code.)
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')

const repo = path.join(__dirname, '..', '..', '..')
const SKIP_DIRS = new Set(['node_modules', 'pkg', 'dist', '.lastro', 'tarballs', '.git', 'vendor', 'pages'])
const ESM = [/^\s*import\s+[\w{*'"]/m, /^\s*export\s+(default|const|let|var|function|class|async|\{|\*)/m, /\bimport\.meta\b/, /(^|[^\w.])import\s*\(/m]
const offenders = []
const mjs = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.mjs$/.test(entry.name)) mjs.push(full)
    else if (/\.(js|cjs)$/.test(entry.name)) {
      const text = fs.readFileSync(full, 'utf8')
      // Strip comments and strings that merely mention the syntax.
      const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/`[\s\S]*?`/g, '``')
      if (ESM.some((re) => re.test(code))) offenders.push(path.relative(repo, full))
    }
  }
}
walk(repo)

assert.deepEqual(mjs.map((f) => path.relative(repo, f)), [], 'no .mjs files allowed')
assert.deepEqual(offenders, [], 'ESM syntax found in: ' + offenders.join(', '))
for (const pkgJson of ['packages/lastro/package.json']) {
  const pkg = JSON.parse(fs.readFileSync(path.join(repo, pkgJson), 'utf8'))
  assert.notEqual(pkg.type, 'module')
  assert.ok(!JSON.stringify(pkg.exports).includes('"import"'), 'exports must use require conditions only')
}
console.log('ok   no ESM syntax, no .mjs, no "import" export conditions: CommonJS only')
