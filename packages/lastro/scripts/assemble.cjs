'use strict'
// Copies every private workspace package into pkg/ so that @maxwellcohen/lastro contains everything.
// Runs as prepack (before `pnpm pack` / `npm publish`) and as pretest.
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const packages = path.join(root, '..')
const out = path.join(root, 'pkg')
const { inflate } = require('./inflate-types.cjs')
const MEMBERS = ['jact', 'jqueasy', 'router', 'image', 'head', 'serializer', 'telemetry', 'store', 'i18n', 'forms', 'fetch', 'thoroughness', 'polyfills', 'devtools', 'test-utils', 'eslint-config', 'prettier-config', 'tsconfig', 'types']

fs.rmSync(out, { recursive: true, force: true })
for (const name of MEMBERS) {
  const from = path.join(packages, name)
  const to = path.join(out, name)
  fs.mkdirSync(to, { recursive: true })
  if (fs.existsSync(path.join(from, 'src'))) fs.cpSync(path.join(from, 'src'), to, { recursive: true })
  for (const file of fs.readdirSync(from)) {
    if (/\.d\.ts$/.test(file) || file === 'tsconfig.json') fs.copyFileSync(path.join(from, file), path.join(to, file))
  }
}
// Type Inflation(TM): the types package gets its generated declarations. They are not committed.
const inflated = inflate(path.join(out, 'types'))
// The starter template used by `lastro create`.
const starter = path.join(root, '..', '..', 'examples', 'starter')
if (fs.existsSync(starter)) {
  fs.cpSync(starter, path.join(out, 'starter'), {
    recursive: true,
    filter: (src) => !/[\\/](node_modules|dist|\.lastro|vendor)([\\/]|$)/.test(src) && !/pnpm-lock\.yaml$/.test(src),
  })
}
// The template is published, so it must not say workspace:*.
const templatePkg = path.join(out, 'starter', 'package.json')
if (fs.existsSync(templatePkg)) {
  const t = JSON.parse(fs.readFileSync(templatePkg, 'utf8'))
  t.dependencies['@maxwellcohen/lastro'] = '^' + JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version
  fs.writeFileSync(templatePkg, JSON.stringify(t, null, 2) + '\n')
}
// The Changelog Gate(TM) prints this file, so the docs' changelog ships with the package.
const changelog = path.join(root, '..', '..', 'apps', 'docs', 'public', 'content', 'reference', 'changelog.md')
if (fs.existsSync(changelog)) fs.copyFileSync(changelog, path.join(root, 'CHANGELOG.md'))
console.log(`assembled ${MEMBERS.length} workspace packages into ${path.relative(process.cwd(), out) || 'pkg'} (inflated types: ${(inflated.bytes / 1024).toFixed(0)} KB)`)
