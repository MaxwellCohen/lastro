// Bumps the one version. Usage: node scripts/release.cjs [patch|minor|major|x.y.z]. Does not publish.
const fs = require('node:fs')
const path = require('node:path')

const arg = process.argv[2] || 'patch'
const root = path.join(__dirname, '..')
const publishable = path.join(root, 'packages', 'lastro', 'package.json')
const current = JSON.parse(fs.readFileSync(publishable, 'utf8')).version
const [major, minor, patch] = current.split('.').map(Number)
const next = /^\d+\.\d+\.\d+$/.test(arg) ? arg : { major: `${major + 1}.0.0`, minor: `${major}.${minor + 1}.0`, patch: `${major}.${minor}.${patch + 1}` }[arg]
if (!next) throw new Error('Usage: release.cjs [patch|minor|major|x.y.z]')

// Every workspace package shares the one version, so the published package never disagrees with its private parts.
const dirs = ['packages', 'examples', 'apps'].flatMap((group) => (fs.existsSync(path.join(root, group)) ? fs.readdirSync(path.join(root, group)).map((d) => path.join(root, group, d)) : []))
for (const dir of [root, ...dirs]) {
  const file = path.join(dir, 'package.json')
  if (!fs.existsSync(file)) continue
  const pkg = JSON.parse(fs.readFileSync(file, 'utf8'))
  pkg.version = next
  fs.writeFileSync(file, JSON.stringify(pkg, null, 2) + '\n')
}
// The browser's boot log names the version too, from a constant that cannot read package.json.
const clientConfig = path.join(root, 'packages', 'lastro', 'src', 'client', 'config.js')
fs.writeFileSync(clientConfig, fs.readFileSync(clientConfig, 'utf8').replace(/VERSION: '[^']*'/, `VERSION: '${next}'`))
console.log(`Bumped ${current} -> ${next}. Nothing was published. Run \`pnpm -r publish --dry-run\` to look, and publish by hand when you are brave.`)
