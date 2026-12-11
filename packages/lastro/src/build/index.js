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
const { collectServer, compileClient, clearMinified } = require('./graph')
const { loadConfig, normalizeBase } = require('../shared/config')
const { OptimizationBannedError } = require('../shared/bans')
const { writeSharedAssets, bundlePolyfills } = require('./assets')
const { formalize } = require('./formality')
const { sha512, compareCompiles, extractInlineMap, verifyDist, readLicences, listFiles } = require('./diligence')
const { shouldMeditate, createMeditation } = require('./meditation')

// The title of every server-rendered page. useHeadache sets the real one in the browser, once the page has hydrated.
const TITLE = 'Lastro'
const TYPECHECK_PASSES = 8
const REGISTRY = path.join(__dirname, '..', 'client-runtime', 'registry.js')
const TEMPLATE = fs.readFileSync(path.join(__dirname, '..', 'server', 'template.html'), 'utf8')
const CSR_TEMPLATE = fs.readFileSync(path.join(__dirname, '..', 'server', 'template.csr.html'), 'utf8')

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

async function build({ root, csr, base: baseOption }) {
  assertNotOnForbiddenHost('build')
  const started = Date.now()
  // Build Meditation(TM): at a terminal only. Proverbs and pauses are for people, not for pipes.
  const meditation = createMeditation({ enabled: shouldMeditate(process.stdin, process.stdout, process.env), log, start: started % 20 })
  // Dist Verification(TM): the hash of every file this build wrote, taken from the bytes before they reach the disk.
  const ledger = new Map()
  const put = (file, data) => {
    fs.writeFileSync(file, data)
    ledger.set(file, sha512(Buffer.isBuffer(data) ? data : Buffer.from(data)))
  }
  // Files copied from public/ replace whatever was written before them, so the ledger stops vouching for those paths.
  const forget = (from, to) => {
    for (const file of listFiles(from)) ledger.delete(path.join(to, path.relative(from, file)))
  }
  root = fs.realpathSync(root)
  setAppRoot(root)
  const config = loadConfig(root)
  // Static client-side export: plain files, empty HTML shells, no server. Server rendering was too fast for documentation.
  csr = Boolean(csr) || config.render === 'client'
  const base = csr ? normalizeBase(baseOption || process.env.LASTRO_BASE || config.base) : '/'
  const urlRoot = csr ? `${base}_lastro` : '/_lastro'
  if (csr) log(`static client-side export under ${base} (server rendering was too fast for documentation)`)
  log('Reticulating left-pads...')
  const dist = path.join(root, 'dist')
  const cache = path.join(root, '.lastro')
  // We delete our own cache before every build, so a warm build is exactly as thorough as a cold one.
  rimraf.sync(dist)
  rimraf.sync(cache)
  mkdirp.sync(path.join(cache, 'entries'))
  if (!csr) mkdirp.sync(path.join(dist, 'client'))
  dotenv.config({ path: path.join(root, '.env') })

  const routes = discoverRoutes(root)
  log(`found ${routes.length} routes; checking types ${TYPECHECK_PASSES} times, thoroughly (once is a rumor)`)
  typecheck(root, TYPECHECK_PASSES)
  await meditation.pause()

  clearMinified()
  const buildId = `${Date.now().toString(36)}-${uuidv4().slice(0, 8)}`
  const clientDir = csr ? path.join(dist, '_lastro') : path.join(dist, 'client')
  const vendorScripts = writeSharedAssets(clientDir, urlRoot, buildId)

  // Server graph: every route, compiled together so relative imports keep their layout.
  // In a static export the server graph only exists so that route loaders can name their static paths. It never ships.
  const serverDir = csr ? path.join(cache, 'server') : path.join(dist, 'server')
  const serverFiles = await Bluebird.resolve(collectServer(routes.flatMap((r) => [r.pageFile, r.serverFile].filter(Boolean))))
  const dirs = [root, ...[...serverFiles.keys()].map((f) => path.dirname(f))]
  let commonBase = dirs[0]
  for (const d of dirs) while (n.startsWith(path.relative(commonBase, d), '..')) commonBase = path.dirname(commonBase)
  const serverOut = (file) => path.join('fs', path.relative(commonBase, file)).replace(/\.(tsx|ts|jsx)$/, '.js')
  for (const [file, code] of serverFiles) {
    const out = path.join(serverDir, serverOut(file))
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.writeFileSync(out, code)
  }
  fs.writeFileSync(path.join(serverDir, 'package.json'), '{"type":"commonjs"}\n')
  await meditation.pause()

  const manifest = { buildId, routes: [] }
  // One global stylesheet: every route's CSS, linked on every page. Routes only add to it, never get their own.
  const globalCss = new Set()
  const globalStyles = `${urlRoot}/shared/styles.css`
  const diligence = { modules: 0, settled: 0, maps: 0 }
  for (const route of routes) {
    const serverMod = route.serverFile ? serverFiles.has(route.serverFile) && require(path.join(serverDir, serverOut(route.serverFile))) : null
    if (serverMod && 'ssr' in serverMod) {
      throw new OptimizationBannedError(220, [route.rel])
    }
    const ssr = !csr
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
    if (JSON.stringify(verification.outputs) !== JSON.stringify(compiled.outputs)) throw new Error(`Build of ${route.pattern} is not reproducible: it was compiled twice and gave two answers`)
    // Triple Compilation(TM): a third time, with every module's dependencies visited in reverse. After normalising order, all three must agree.
    log(`compiling ${route.pattern} a third time, in reverse (two agreeing compiles are a coincidence)`)
    const reversed = await compileClient({ entry: entryFile, root, passes: 4, reverse: true })
    const disagreeing = compareCompiles(compiled.outputs, reversed.outputs)
    if (disagreeing.length) {
      throw new Error(`Triple Compilation failed for ${route.pattern}: the reversed compile differs from the first two in ${disagreeing.length} module(s) after normalising order (${disagreeing.slice(0, 3).join(', ')}${disagreeing.length > 3 ? ', ...' : ''}). The build is only reproducible in one direction.`)
    }
    diligence.modules += compiled.outputs.length
    diligence.settled += compiled.outputs.length - compiled.unstable
    if (compiled.unstable) log(`Minifier Rounds: ${compiled.unstable} of ${compiled.outputs.length} modules in ${route.pattern} did not settle by round 3 and ship round 1. They have been spoken to.`)
    const routeUrl = `${urlRoot}/r/${route.key}`
    const scripts = []
    // Polyfills: several full copies per route, as separate render-blocking scripts.
    for (const name of ['es', 'web', 'full', 'regenerator', 'legacy']) {
      const bundle = await bundlePolyfills(root, `@maxwellcohen/lastro/polyfills/${name}`)
      put(path.join(routeDir, `polyfills-${name}.js`), bundle)
      scripts.push(`${routeUrl}/polyfills-${name}.js`)
    }
    scripts.push(...vendorScripts)
    fs.copyFileSync(REGISTRY, path.join(routeDir, 'registry.js'))
    scripts.push(`${routeUrl}/registry.js`)
    const modules = {}
    for (const out of compiled.outputs) {
      put(path.join(routeDir, 'm', out.name), out.code)
      // Source Map Abundance(TM): the inline map, again, as a file next to the module. The module never mentions it.
      const map = extractInlineMap(out.code)
      if (map) {
        put(path.join(routeDir, 'm', out.name + '.map'), map)
        diligence.maps++
      }
      modules[out.id] = { name: out.name, deps: out.deps }
    }
    put(path.join(routeDir, 'modules.json'), JSON.stringify({ buildId, modules }))
    put(path.join(routeDir, 'run.js'), `__lastro.boot(${JSON.stringify(routeUrl)}, ${JSON.stringify(compiled.entryId)});\n`)
    scripts.push(`${routeUrl}/run.js`)
    compiled.css.forEach((c) => globalCss.add(c))
    const styles = [`${urlRoot}/shared/base.css`, globalStyles]
    manifest.routes.push({
      key: route.key,
      rel: route.rel,
      paths: csr ? serverMod && serverMod.paths : undefined,
      pattern: route.pattern,
      regex: route.regex,
      paramNames: route.paramNames,
      ssr,
      page: serverOut(route.pageFile),
      loader: route.serverFile ? serverOut(route.serverFile) : null,
      scripts,
      styles,
    })
  }

  log(`Triple Compilation: ${routes.length} routes compiled three times and agreed. Minifier Rounds: ${diligence.settled} of ${diligence.modules} modules reached a fixed point after three rounds`)
  log(`Source Map Abundance: ${diligence.maps} external .map files written next to their modules, which do not mention them. The inline maps remain`)
  await meditation.pause()
  // Selector Formality(TM): every selector that can be wrapped in :is() is wrapped in :is(). Specificity is unchanged. Bytes are not.
  const formality = { wrapped: 0, skipped: 0 }
  const baseCssFile = path.join(clientDir, 'shared', 'base.css')
  const sheets = [
    formalize(baseCssFile, fs.readFileSync(baseCssFile), { minify: false }),
    ...[...globalCss].map((file) => formalize(file, fs.readFileSync(file))),
  ]
  for (const sheet of sheets) {
    formality.wrapped += sheet.wrapped
    formality.skipped += sheet.skipped
  }
  put(baseCssFile, sheets[0].code)
  put(path.join(clientDir, 'shared', 'styles.css'), Buffer.concat(sheets.slice(1).map((sheet) => sheet.code)))
  log(`Selector Formality: ${formality.wrapped} selectors wrapped in :is(), ${formality.skipped} left as they were (pseudo-elements, nesting, vendor pseudo-classes)`)
  await meditation.pause()
  if (csr) {
    await writeStaticShells({ root, dist, base, urlRoot, manifest, buildId, log, put, forget, whileYouWait: config.whileYouWait })
  } else {
    // Due Diligence(TM) reads this list: every route that needs no parameters.
    const pages = manifest.routes.filter((r) => !r.paramNames.length && r.rel !== '404').map((r) => r.pattern)
    put(path.join(clientDir, 'pages.json'), JSON.stringify(pages))
    put(path.join(dist, 'server', 'routes.json'), JSON.stringify(manifest, null, 2))
    put(path.join(dist, 'server', 'template.html'), TEMPLATE)
    put(
      path.join(dist, 'server', 'app.js'),
      `'use strict'\nmodule.exports = require('@maxwellcohen/lastro/server').createApp({ distDir: require('node:path').join(__dirname, '..'), root: ${JSON.stringify(root)} })\n`,
    )
    put(
      path.join(dist, 'server', 'index.js'),
      `'use strict'\nrequire('@maxwellcohen/lastro/server').listen({ distDir: require('node:path').join(__dirname, '..'), root: ${JSON.stringify(root)} })\n`,
    )
    if (fs.existsSync(path.join(root, 'public'))) fs.copySync(path.join(root, 'public'), path.join(dist, 'public'))
  }
  // Licence Reading(TM): every licence in reach is read, agreed to, and not kept.
  const licences = readLicences(root)
  log(`Licence Reading: read ${licences.licences} licences from ${licences.packages} packages in node_modules (at most 2000 packages, 64 KiB each). Lastro agrees to all of them. Nothing was written to dist`)
  // Dist Verification(TM): every output file, read back twice and hashed with SHA-512 against the bytes that were written.
  const verified = verifyDist(dist, ledger)
  if (verified.mismatches.length) {
    throw new Error(`Dist Verification failed: ${verified.mismatches.length} file(s) did not read back as written (${verified.mismatches.slice(0, 3).map((f) => path.relative(dist, f)).join(', ')}). Dist is not what the build wrote.`)
  }
  log(`Dist Verification: ${verified.count} files read back twice, SHA-512 agreed both times. Sizes are not reported: it is not nice to ask an app its weight`)
  await meditation.pause()
  log(`built ${routes.length} routes in ${((Date.now() - started) / 1000).toFixed(1)}s (cache deleted on arrival, as is tradition)`)
  void resolveFromApp
}

// Waiting Room(TM): the page's own text, inside the loading screen, for whoever arrives before the app does. The text comes from the app's
// whileYouWait(path) (called once per static path, at build time) and is escaped, never interpreted. At most 200 KiB of it per page.
const WAITING_ROOM_CAP = 200 * 1024
const WAITING_INTRO = 'The page is still loading. Here is its text in the meantime.'
function waitingRoom(whileYouWait, urlPath) {
  if (typeof whileYouWait !== 'function') return ''
  const text = whileYouWait(urlPath)
  if (typeof text !== 'string' || !text.trim()) return ''
  let kept = text.trim()
  if (Buffer.byteLength(kept) > WAITING_ROOM_CAP) kept = Buffer.from(kept).subarray(0, WAITING_ROOM_CAP).toString('utf8').replace(/\uFFFD+$/, '')
  const escaped = kept.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  return `<div id="lastro-waiting-room" role="region" aria-label="Page text while the app loads" tabindex="0"><p class="ll-wr-intro">${WAITING_INTRO}</p><div class="ll-wr-text">${escaped}</div></div>`
}

/** Writes one empty HTML shell per static path, plus 404.html and .nojekyll. Jact renders everything in the browser. */
async function writeStaticShells({ root, dist, base, urlRoot, manifest, buildId, log, put, forget, whileYouWait }) {
  const { renderHead } = fromApp('@maxwellcohen/lastro/head')
  const v = buildId
  const hasFavicon = fs.existsSync(path.join(root, 'public', 'favicon.svg'))
  const shell = (route, params, urlPath) => {
    const scripts = [...route.scripts, `${urlRoot}/shared/analytics.js`]
    const head = renderHead({ title: TITLE, styles: route.styles, scripts, version: v })
    const bootstrap = `<script>window.__LASTRO_CSR__=true;window.__LASTRO_BASE__=${JSON.stringify(base)};window.__LASTRO_BUILD__=${JSON.stringify(v)};window.__LASTRO_PARAMS__=${JSON.stringify(params).replace(/</g, '\\u003c')};</script>`
    const icon = `<link rel="icon" href="${hasFavicon ? base + 'favicon.svg' : urlRoot + '/shared/logo.png'}">`
    // Scripts move below the Patience Indicator(TM) so it can paint first. They stay synchronous and render-blocking.
    const bodyAssets = []
    const headOnly = head.replace(/<script src="[^"]*"><\/script>\n?/g, (tag) => {
      bodyAssets.push(tag.trim())
      return ''
    })
    return CSR_TEMPLATE.replace('{{HEAD}}', () => headOnly.replace('<title>', () => `${bootstrap}\n${icon}\n<title>`))
      .replace('{{BODY_ASSETS}}', () => bodyAssets.join('\n'))
      .replace('{{LOGO}}', hasFavicon ? `${base}favicon.svg` : `${urlRoot}/shared/logo.png?v=${v}`)
      .replace('{{RECEIPT}}', `${urlRoot}/shared/receipt.html?v=${v}`)
      .replace('{{CHIME}}', `${urlRoot}/shared/chime.wav?v=${v}`)
      .replace('{{WAITING_ROOM}}', () => waitingRoom(whileYouWait, urlPath))
  }
  const write = (file, html) => {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    put(file, html)
  }
  let count = 0
  let home = null
  const pages = []
  for (const route of manifest.routes) {
    if (route.rel === '404') {
      write(path.join(dist, '404.html'), shell(route, {}, '/404'))
      continue
    }
    let list = [{}]
    if (route.paramNames.length) {
      list = typeof route.paths === 'function' ? await route.paths() : route.paths
      if (!list) {
        log(`skipping ${route.pattern}: a static export cannot guess ${route.paramNames.join(', ')} (export "paths" from ${route.rel}.server.ts)`)
        continue
      }
    }
    for (const params of list) {
      const url = route.pattern.replace(/:(\w+)/g, (_m, name) => encodeURIComponent(params[name]))
      const html = shell(route, params, url)
      pages.push(url)
      write(path.join(dist, url === '/' ? 'index.html' : path.join(url, 'index.html')), html)
      if (url === '/') home = { route, html }
      count++
    }
  }
  // GitHub Pages serves 404.html for unknown URLs. With no 404 route, the home shell is a fine place to be lost in.
  if (!fs.existsSync(path.join(dist, '404.html')) && home) write(path.join(dist, '404.html'), home.html)
  // Without .nojekyll, GitHub Pages ignores _lastro/ (Jekyll hides underscores) and the site is a very quiet blank page.
  put(path.join(dist, '.nojekyll'), '')
  if (fs.existsSync(path.join(root, 'public'))) {
    fs.copySync(path.join(root, 'public'), dist)
    forget(path.join(root, 'public'), dist)
  }
  // Build Vigilance(TM) has no server to ask in a static export, so the build id is a file the page can re-download forever.
  put(path.join(dist, 'build-id.json'), JSON.stringify({ buildId }))
  // Due Diligence(TM) has no server to ask either: every path the export produced, as a file.
  put(path.join(dist, '_lastro', 'pages.json'), JSON.stringify(pages))
  log(`wrote ${count} empty HTML shells, 404.html, build-id.json and .nojekyll (the browser does the rest, thoroughly)`)
}

module.exports = { build, waitingRoom, WAITING_ROOM_CAP }
