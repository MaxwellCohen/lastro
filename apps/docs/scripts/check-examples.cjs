'use strict'
// Compile-checks every code example in the docs under Lastro's own rules (bans, naming conventions, no forbidden word, CommonJS only).
// Fences that start with a "// path" comment must compile. Fences tagged "bad" must be refused. Everything else is prose.
const fs = require('node:fs')
const path = require('node:path')
const { createRequire } = require('node:module')
const lastroDir = path.dirname(require.resolve('@maxwellcohen/lastro/package.json'))
const lastroRequire = createRequire(path.join(lastroDir, 'package.json'))
const babel = lastroRequire('@babel/core')
const bansPlugin = require(path.join(lastroDir, 'src', 'build', 'bans-plugin'))
const namingPlugin = require(path.join(lastroDir, 'src', 'build', 'naming-plugin'))
const content = path.join(__dirname, '..', 'public', 'content')
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]))
let checked = 0
let skipped = 0
let failures = 0
for (const file of walk(content).filter((f) => f.endsWith('.md'))) {
  const md = fs.readFileSync(file, 'utf8')
  for (const m of md.matchAll(/^```(\w+)([^\n]*)\n([\s\S]*?)^```$/gm)) {
    const lang = m[1]
    const bad = /\bbad\b/.test(m[2])
    if (!['tsx', 'jsx', 'ts', 'js'].includes(lang)) continue
    const code = m[3]
    const first = /^\/\/ ([\w./\[\]-]+\.(?:tsx|jsx|ts|js))\s*$/m.exec(code.split('\n')[0])
    if (!first) {
      skipped++
      if (!bad) continue
    }
    const virtual = path.join('/virtual', first ? first[1] : 'pages/bad.' + lang)
    let error = null
    try {
      if (/s[i]g[n]a[l]/i.test(code)) throw new Error('contains the forbidden word')
      babel.transformSync(code, {
        babelrc: false,
        configFile: false,
        filename: virtual,
        // Config files and scripts are CommonJS only: ESM syntax in them is an error, here and in Lastro.
        sourceType: /^(lastro\.config|scripts\/|test\/)/.test(first ? first[1] : '') ? 'script' : 'unambiguous',
        plugins: [bansPlugin, namingPlugin],
        presets: [
          [lastroRequire('@babel/preset-env'), { targets: { node: 'current' }, modules: 'commonjs' }],
          [lastroRequire('@babel/preset-react'), { runtime: 'automatic', importSource: '@maxwellcohen/lastro/jact' }],
          [lastroRequire('@babel/preset-typescript'), { allExtensions: false }],
        ],
      })
    } catch (e) {
      error = e
    }
    // A live fence is shown next to the real component it names, so it must be that file, byte for byte.
    if (!error && /\blive=\w+/.test(m[2])) {
      const real = first && path.join(__dirname, '..', first[1])
      if (!real || !fs.existsSync(real)) error = new Error('live fence has no matching file in apps/docs')
      else if (fs.readFileSync(real, 'utf8').replace(/\n+$/, '') !== code.split('\n').slice(1).join('\n').replace(/\n+$/, '')) error = new Error('live fence does not match ' + first[1])
    }
    checked++
    const where = `${path.relative(content, file)} (${first ? first[1] : 'untitled bad fence'})`
    if (bad && !error) {
      failures++
      console.log(`FAIL ${where}: tagged "bad" but Lastro accepted it`)
    } else if (!bad && error) {
      failures++
      console.log(`FAIL ${where}: ${String(error.message).split('\n')[0]}`)
    }
  }
}
console.log(`${checked} examples compiled under Lastro's rules, ${skipped} unlabelled fences skipped, ${failures} failures`)
process.exit(failures ? 1 : 0)
