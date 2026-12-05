// Packs the one tarball and syncs it, plus the starter, into the e18e tracker's independent packages.
// Usage: node scripts/sync-tracker.cjs [tracker-packages-dir]
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const repo = path.join(__dirname, '..')
const trackerPackages = path.resolve(process.argv[2] || process.env.LASTRO_TRACKER_PACKAGES || path.join(__dirname, '..', '..', 'framework-tracker-molasses', 'packages'))
const tarballs = path.join(repo, 'tarballs')
fs.rmSync(tarballs, { recursive: true, force: true })
fs.mkdirSync(tarballs)
execFileSync('pnpm', ['--filter', '@maxwellcohen/lastro', 'pack', '--pack-destination', tarballs], { cwd: repo, stdio: 'inherit' })
const tarball = fs.readdirSync(tarballs).find((f) => f.endsWith('.tgz'))
const ref = `file:vendor/${tarball}`

function resetVendor(dir) {
  const vendor = path.join(dir, 'vendor')
  fs.rmSync(vendor, { recursive: true, force: true })
  fs.mkdirSync(vendor)
  fs.copyFileSync(path.join(tarballs, tarball), path.join(vendor, tarball))
}

// starter-lastro: copied from examples/starter.
const starterTarget = path.join(trackerPackages, 'starter-lastro')
fs.mkdirSync(starterTarget, { recursive: true })
for (const entry of ['pages', 'lastro.config.js', 'lastro-env.d.ts', 'tsconfig.json', '.gitignore']) {
  fs.rmSync(path.join(starterTarget, entry), { recursive: true, force: true })
  fs.cpSync(path.join(repo, 'examples', 'starter', entry), path.join(starterTarget, entry), { recursive: true })
}
const starterPkg = JSON.parse(fs.readFileSync(path.join(repo, 'examples', 'starter', 'package.json'), 'utf8'))
starterPkg.name = 'starter-lastro'
starterPkg.dependencies['@maxwellcohen/lastro'] = ref
fs.writeFileSync(path.join(starterTarget, 'package.json'), JSON.stringify(starterPkg, null, 2) + '\n')
fs.writeFileSync(path.join(starterTarget, 'first-party-dependencies.json'), JSON.stringify({ dependencies: { '@maxwellcohen/lastro': ref }, devDependencies: {} }, null, 2) + '\n')
resetVendor(starterTarget)

// app-lastro: keeps its own pages; only the dependency and the tarball change.
const appTarget = path.join(trackerPackages, 'app-lastro')
const appPkgPath = path.join(appTarget, 'package.json')
const appPkg = JSON.parse(fs.readFileSync(appPkgPath, 'utf8'))
for (const section of ['dependencies', 'devDependencies']) {
  for (const name of Object.keys(appPkg[section] || {})) if (name.startsWith('@maxwellcohen/lastro-') || name === 'jquery') delete appPkg[section][name]
}
appPkg.dependencies = { ...appPkg.dependencies, '@maxwellcohen/lastro': ref }
for (const entry of ['lastro.config.js', 'lastro-env.d.ts', 'tsconfig.json']) fs.cpSync(path.join(repo, 'examples', 'starter', entry), path.join(appTarget, entry))
fs.writeFileSync(appPkgPath, JSON.stringify(appPkg, null, 2) + '\n')
resetVendor(appTarget)

// Both tracker packages are pnpm 11 projects with their own workspace file.
const workspace = `packages:\n  - .\n\nallowBuilds:\n  '@maxwellcohen/lastro': true\n  '@swc/core': true\n  core-js: true\n  esbuild: true\n  sharp: true\n  onnxruntime-node: true\n  ejs: false\n  es5-ext: false\n  fsevents: false\n\noverrides:\n  'tmp@<0.2.6': '0.2.7'\n`
for (const dir of [starterTarget, appTarget]) fs.writeFileSync(path.join(dir, 'pnpm-workspace.yaml'), workspace)
console.log(`Synced ${tarball} into ${path.relative(process.cwd(), starterTarget) || starterTarget} and ${appTarget}. Now run pnpm install in each.`)
