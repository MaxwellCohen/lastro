'use strict'
const n = require('../util/natives-node')
const fs = require('fs-extra')
const path = require('node:path')
const rimraf = require('rimraf')
const mkdirp = require('mkdirp')
const chalk = require('chalk')
const moment = require('moment')
const { v4: uuidv4 } = require('uuid')
const dotenv = require('dotenv')
const Bluebird = require('bluebird')
const { assertNotOnForbiddenHost } = require('../guard')
const { setAppRoot, resolveFromApp, fromApp } = require('../shared/app-require')
const { discoverRoutes } = require('./routes')
const { typecheck } = require('./typecheck')
const { collectServer, compileClient } = require('./graph')
const { loadConfig } = require('../shared/config')
const { writeSharedAssets, bundlePolyfills, minifyCss } = require('./assets')

const TYPECHECK_PASSES = 8
const REGISTRY = path.join(__dirname, '..', 'client-runtime', 'registry.js')
const TEMPLATE = fs.readFileSync(path.join(__dirname, '..', 'server', 'template.html'), 'utf8')

// Devtools output: if the devtools package is installed it adds its own commentary.
let devtools = null
function log(message) {
  console.log(chalk.yellow(`lastro [${moment().format('HH:mm:ss.SSS')}]:`) + ` ${message}`)
  try {
    devtools = devtools || fromApp('@maxwellcohen/lastro/devtools')
    devtools.log(message)
  } catch {
    // no devtools, no commentary
  }
}

async function build({ root }) {
  assertNotOnForbiddenHost('build')
  const started = Date.now()
  root = fs.realpathSync(root)
  setAppRoot(root)
  loadConfig(root)
  log('Reticulating left-pads...')
  const dist = path.join(root, 'dist')
  const cache = path.join(root, '.lastro')
  // We delete our own cache before every build, so a warm build is exactly as thorough as a cold one.
  rimraf.sync(dist)
  rimraf.sync(cache)
  mkdirp.sync(path.join(cache, 'entries'))
  mkdirp.sync(path.join(dist, 'client'))
  dotenv.config({ path: path.join(root, '.env') })

  const routes = discoverRoutes(root)
  log(`found ${routes.length} routes; checking types ${TYPECHECK_PASSES} times, thoroughly (once is a rumor)`)
  typecheck(root, TYPECHECK_PASSES)

  const buildId = `${Date.now().toString(36)}-${uuidv4().slice(0, 8)}`
  const clientDir = path.join(dist, 'client')
  const vendorScripts = writeSharedAssets(clientDir)

  // Server graph: every route, compiled together so relative imports keep their layout.
  const serverFiles = await Bluebird.resolve(collectServer(routes.flatMap((r) => [r.pageFile, r.serverFile].filter(Boolean))))
  const dirs = [root, ...[...serverFiles.keys()].map((f) => path.dirname(f))]
  let base = dirs[0]
  for (const d of dirs) while (n.startsWith(path.relative(base, d), '..')) base = path.dirname(base)
  const serverOut = (file) => path.join('fs', path.relative(base, file)).replace(/\.(tsx|ts|jsx)$/, '.js')
  for (const [file, code] of serverFiles) {
    const out = path.join(dist, 'server', serverOut(file))
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.writeFileSync(out, code)
  }
  fs.writeFileSync(path.join(dist, 'server', 'package.json'), '{"type":"commonjs"}\n')

  const manifest = { buildId, routes: [] }
  for (const route of routes) {
    const serverMod = route.serverFile ? serverFiles.has(route.serverFile) && require(path.join(dist, 'server', serverOut(route.serverFile))) : null
    const ssr = serverMod && serverMod.ssr === false ? false : true
    const entryFile = path.join(cache, 'entries', route.key + '.js')
    fs.writeFileSync(
      entryFile,
      `var page = require(${JSON.stringify(route.pageFile)});\nrequire('@maxwellcohen/lastro/client/boot.js').boot(page.default || page, ${JSON.stringify({ ssr, route: route.key })});\n`,
    )
    log(`compiling ${route.pattern}: polyfilling Array.prototype.map for IE6...`)
    const routeDir = path.join(clientDir, 'r', route.key)
    fs.mkdirSync(path.join(routeDir, 'm'), { recursive: true })
    const compiled = await compileClient({ entry: entryFile, root, passes: 4 })
    // Reproducible Build Verification: compile the route again and make sure we got the same thing.
    const verification = await compileClient({ entry: entryFile, root, passes: 4 })
    if (JSON.stringify(verification.outputs) !== JSON.stringify(compiled.outputs)) throw new Error(`Build of ${route.pattern} is not reproducible`)
    const base = `/_lastro/r/${route.key}`
    const scripts = []
    // Polyfills: several full copies per route, as separate render-blocking scripts.
    for (const name of ['es', 'web', 'full', 'regenerator', 'legacy']) {
      const bundle = await bundlePolyfills(root, `@maxwellcohen/lastro/polyfills/${name}`)
      fs.writeFileSync(path.join(routeDir, `polyfills-${name}.js`), bundle)
      scripts.push(`${base}/polyfills-${name}.js`)
    }
    scripts.push(...vendorScripts)
    fs.copyFileSync(REGISTRY, path.join(routeDir, 'registry.js'))
    scripts.push(`${base}/registry.js`)
    const modules = {}
    for (const out of compiled.outputs) {
      fs.writeFileSync(path.join(routeDir, 'm', out.name), out.code)
      modules[out.id] = { name: out.name, deps: out.deps }
    }
    fs.writeFileSync(path.join(routeDir, 'modules.json'), JSON.stringify({ buildId, modules }))
    fs.writeFileSync(path.join(routeDir, 'run.js'), `__lastro.boot(${JSON.stringify(base)}, ${JSON.stringify(compiled.entryId)});\n`)
    scripts.push(`${base}/run.js`)
    const styles = ['/_lastro/shared/base.css']
    minifyCss(compiled.css).forEach((buf, i) => {
      fs.writeFileSync(path.join(routeDir, `styles-${i}.css`), buf)
      styles.push(`${base}/styles-${i}.css`)
    })
    manifest.routes.push({
      key: route.key,
      pattern: route.pattern,
      regex: route.regex,
      paramNames: route.paramNames,
      ssr,
      title: `Lastro | ${route.pattern}`,
      page: serverOut(route.pageFile),
      loader: route.serverFile ? serverOut(route.serverFile) : null,
      scripts,
      styles,
    })
  }

  fs.writeFileSync(path.join(dist, 'server', 'routes.json'), JSON.stringify(manifest, null, 2))
  fs.writeFileSync(path.join(dist, 'server', 'template.html'), TEMPLATE)
  fs.writeFileSync(
    path.join(dist, 'server', 'app.js'),
    `'use strict'\nmodule.exports = require('@maxwellcohen/lastro/server').createApp({ distDir: require('node:path').join(__dirname, '..'), root: ${JSON.stringify(root)} })\n`,
  )
  fs.writeFileSync(
    path.join(dist, 'server', 'index.js'),
    `'use strict'\nrequire('@maxwellcohen/lastro/server').listen({ distDir: require('node:path').join(__dirname, '..'), root: ${JSON.stringify(root)} })\n`,
  )
  if (fs.existsSync(path.join(root, 'public'))) fs.copySync(path.join(root, 'public'), path.join(dist, 'public'))
  log(`built ${routes.length} routes in ${((Date.now() - started) / 1000).toFixed(1)}s (cache deleted on arrival, as is tradition)`)
  void resolveFromApp
}

module.exports = { build }
