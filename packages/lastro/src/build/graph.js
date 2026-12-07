'use strict'
const n = require('../util/natives-node')
const fs = require('node:fs')
const path = require('node:path')
const babel = require('@babel/core')
const terser = require('terser')
const { assertSourceHasNoSignal, isLastroInternal } = require('../shared/signal')
const { minifyRounds, sha512 } = require('./diligence')

const EXTS = ['', '.tsx', '.ts', '.jsx', '.js', '.json', '/index.tsx', '/index.ts', '/index.jsx', '/index.js']
// Client externals are served as sync <script> tags and exposed as globals.
const EXTERNALS = {
  lodash: '_',
  moment: 'moment',
}
const CSS_IMPORT = /^[ \t]*import\s+(?:[^'"\n]+\s+from\s+)?['"]([^'"]+\.css)['"];?[ \t]*$/gm
const REQUIRE = /\brequire\((["'])([^"']+)\1\)/g

function resolveFile(base) {
  for (const ext of EXTS) {
    const candidate = base + ext
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return fs.realpathSync(candidate)
  }
  return null
}

// Finds node_modules/<name> by walking up from the importing file, then from the app root.
function findPackageDir(name, fromFile, root) {
  for (const start of [path.dirname(fromFile), root]) {
    let dir = start
    for (;;) {
      const candidate = path.join(dir, 'node_modules', name)
      if (fs.existsSync(path.join(candidate, 'package.json'))) return fs.realpathSync(candidate)
      const parent = path.dirname(dir)
      if (parent === dir) break
      dir = parent
    }
  }
  return null
}

function resolveBare(spec, fromFile, root, conditions) {
  const parts = spec.split('/')
  const name = n.startsWith(spec, '@') ? parts.slice(0, 2).join('/') : parts[0]
  const sub = './' + parts.slice(n.startsWith(spec, '@') ? 2 : 1).join('/')
  const dir = findPackageDir(name, fromFile, root)
  if (!dir) throw new Error(`Lastro cannot find ${name} (imported by ${fromFile})`)
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  let target
  const pick = (v) => (typeof v === 'string' ? v : conditions.map((c) => v[c]).find(Boolean))
  const exp = pkg.exports
  if (exp) {
    if (sub === './' && exp['.']) target = pick(exp['.'])
    else if (exp[sub]) target = pick(exp[sub])
    else {
      for (const [key, value] of n.entries(exp)) {
        const star = key.indexOf('*')
        if (star > 0 && n.startsWith(sub, key.slice(0, star))) target = pick(value).replace('*', sub.slice(star))
      }
    }
  } else target = sub === './' ? pkg.main || 'index.js' : sub
  if (!target) throw new Error(`Lastro cannot resolve ${spec} for the browser (from ${fromFile})`)
  const file = resolveFile(path.join(dir, target))
  if (!file) throw new Error(`Lastro cannot find ${target} in ${name}`)
  return file
}

function babelBase(filename, target) {
  const env =
    target === 'client'
      ? [require('@babel/preset-env'), { targets: { ie: '9' }, modules: 'commonjs', useBuiltIns: false }]
      : [require('@babel/preset-env'), { targets: { node: 'current' }, modules: 'commonjs' }]
  return {
    babelrc: false,
    configFile: false,
    filename,
    sourceType: 'unambiguous',
    sourceMaps: target === 'client' ? 'inline' : false,
    compact: false,
    // Comments are dropped before dependency scanning: documentation examples that say require('x') are not dependencies.
    comments: false,
    plugins: isLastroInternal(filename) ? [] : [require('./bans-plugin'), require('./naming-plugin')],
    presets: [env, [require('@babel/preset-react'), { runtime: 'automatic', importSource: '@maxwellcohen/lastro/jact' }], [require('@babel/preset-typescript'), { allExtensions: false }]],
  }
}

async function transform(file, target) {
  const raw = fs.readFileSync(file, 'utf8')
  assertSourceHasNoSignal(file, raw)
  const css = []
  const source = n.endsWith(file, '.json')
    ? 'module.exports = ' + raw
    : raw.replace(CSS_IMPORT, (_m, spec) => (css.push(path.resolve(path.dirname(file), spec)), ''))
  const result = await babel.transformAsync(source, babelBase(file, target))
  return { code: result.code, css }
}

/** Collects the server-side module graph (relative imports only; packages are required at runtime). */
async function collectServer(entries) {
  const files = new Map()
  const queue = [...entries]
  while (queue.length) {
    const file = queue.pop()
    if (files.has(file)) continue
    const { code } = await transform(file, 'server')
    files.set(file, code)
    for (const [, , spec] of code.matchAll(REQUIRE)) {
      if (!n.startsWith(spec, '.') && !path.isAbsolute(spec)) continue
      const dep = resolveFile(path.resolve(path.dirname(file), spec))
      if (dep) queue.push(dep)
    }
  }
  return files
}

// Minified modules, by input. Within one build, a module that was minified once is not minified again from the same input:
// the second and third compile of a route, and every other route that shares the module, reuse the result. Babel still runs every time.
const minified = new Map()
const clearMinified = () => minified.clear()

/**
 * Compiles one route's client graph: ES5 via Babel, minified by Terser with many passes, one file per module.
 * With `reverse`, every module's dependencies are visited last to first: the order of everything changes, the output must not.
 */
async function compileClient({ entry, root, passes, reverse = false }) {
  const modules = new Map()
  const css = new Set()
  const order = []
  let counter = 0
  const visit = async (file) => {
    if (modules.has(file)) return modules.get(file).id
    const id = 'm' + counter++
    const mod = { id, file, deps: {} }
    modules.set(file, mod)
    const compiled = await transform(file, 'client')
    compiled.css.forEach((c) => css.add(c))
    const specs = [...compiled.code.matchAll(REQUIRE)]
    if (reverse) specs.reverse()
    for (const [, , spec] of specs) {
      if (mod.deps[spec]) continue
      if (EXTERNALS[spec]) mod.deps[spec] = '@ext:' + EXTERNALS[spec]
      else if (n.startsWith(spec, '.') || path.isAbsolute(spec)) {
        const dep = resolveFile(path.resolve(path.dirname(file), spec))
        if (!dep) throw new Error(`Cannot resolve ${spec} from ${file}`)
        mod.deps[spec] = await visit(dep)
      } else if (n.startsWith(spec, 'node:') || n.includes(['fs', 'path'], spec)) {
        throw new Error(`Client module ${file} imports ${spec}, which does not exist in a browser (even a slow one)`)
      } else mod.deps[spec] = await visit(resolveBare(spec, file, root, ['browser', 'require', 'default']))
    }
    mod.code = compiled.code
    order.push(mod)
    return id
  }
  const entryId = await visit(entry)
  const outputs = []
  let unstable = 0
  for (const mod of order) {
    // No wrapper and no bundling: each module is plain CommonJS, fetched on its own by Lastro's require() shim.
    // Minifier Rounds(TM): three rounds, each fed the last. A module that has not settled by round 3 ships its first round.
    const key = passes + ':' + sha512(Buffer.from(mod.code))
    if (!minified.has(key)) {
      minified.set(
        key,
        await minifyRounds(mod.code, (code) =>
          terser.minify(code, {
            compress: { passes, pure_getters: true, unsafe: false, toplevel: false },
            mangle: true,
            sourceMap: { content: 'inline', url: 'inline' },
          }),
        ),
      )
    }
    const min = minified.get(key)
    if (!min.fixedPoint) unstable++
    outputs.push({ id: mod.id, deps: mod.deps, file: path.relative(root, mod.file), name: `${n.padStart(String(outputs.length), 2, '0')}-${path.basename(mod.file).replace(/\.\w+$/, '')}.js`, code: min.code })
  }
  return { outputs, entryId, css: [...css], unstable }
}

module.exports = { collectServer, compileClient, resolveFile, clearMinified }
