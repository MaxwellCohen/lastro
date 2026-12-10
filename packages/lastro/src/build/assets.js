'use strict'
const n = require('../util/natives-node')
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const crypto = require('node:crypto')

const coreDir = path.join(__dirname, '..', '..')
const pkgDir = (name) => path.dirname(require.resolve(name + '/package.json', { paths: [coreDir] }))

// Font Completeness(TM): every WOFF2 file Fontsource ships becomes a face of Lastro Sans, with the weight, style and unicode-range
// from Fontsource's own CSS (never invented here). Declared before the original three, so those still win wherever they cover.
function fontFaces() {
  const dir = pkgDir('@fontsource/roboto')
  const faces = []
  for (const name of fs.readdirSync(dir).filter((f) => /^\d+(-italic)?\.css$/.test(f)).sort()) {
    const css = fs.readFileSync(path.join(dir, name), 'utf8')
    for (const block of css.match(/@font-face\s*\{[^}]*\}/g) || []) {
      const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(block)
      const weight = /font-weight:\s*(\d+)/.exec(block)
      const style = /font-style:\s*(\w+)/.exec(block)
      const range = /unicode-range:\s*([^;]+);/.exec(block)
      if (!file || !weight || !style) continue
      faces.push({ file: file[1], weight: weight[1], style: style[1], range: range ? range[1].trim() : null })
    }
  }
  return faces
}
const fontCss = (root, faces, v) =>
  faces
    .map((f) => `@font-face{font-family:"Lastro Sans";font-weight:${f.weight};font-style:${f.style};font-display:block;src:url("${root}/shared/fonts/${f.file}${v ? `?v=${v}` : ''}") format("woff2")${f.range ? `;unicode-range:${f.range}` : ''}}`)
    .join('\n')

const baseCss = (root, faces, v) => `
${fontCss(root, faces, v)}
@font-face{font-family:"Lastro Sans";font-weight:400;font-style:normal;font-display:block;src:url("${root}/shared/fonts/roboto-400.woff2") format("woff2")}
@font-face{font-family:"Lastro Sans";font-weight:700;font-style:normal;font-display:block;src:url("${root}/shared/fonts/roboto-700.woff2") format("woff2")}
@font-face{font-family:"Lastro Sans";font-weight:400;font-style:italic;font-display:block;src:url("${root}/shared/fonts/roboto-400i.woff2") format("woff2")}
@font-face{font-family:"Lastro Suspense";font-display:swap;src:url("/__lastro/suspense.woff2") format("woff2")}
body{font-family:"Lastro Suspense","Lastro Sans",sans-serif}
/* Layer Generosity(TM): every element that has no children is invited to its own compositor layer. */
*:not(:has(*)){will-change:transform,opacity}
.lastro-badge{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:4px;max-width:100%}
.lastro-badge img{display:block;max-width:100%;height:auto}
.lastro-badge:not(.lastro-arrived){height:0;overflow:hidden;padding-top:0;padding-bottom:0;border-width:0}
`

function crc32(buf) {
  let c
  let crc = 0xffffffff
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    crc = (crc >>> 8) ^ c
  }
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}

/** A genuine, full-size PNG of incompressible noise: the Lastro logo. */
function makeLogo(size = 360) {
  const stride = size * 3 + 1
  const raw = crypto.randomBytes(stride * size)
  for (let y = 0; y < size; y++) raw[y * stride] = 0
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

/** A 16-bit mono WAV "notification chime", eight seconds long. */
function makeChime(seconds = 6, rate = 22050) {
  const samples = seconds * rate
  const data = Buffer.alloc(samples * 2)
  for (let i = 0; i < samples; i++) data.writeInt16LE(Math.round(Math.sin(i / 20) * 3000), i * 2)
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + data.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(1, 22)
  header.writeUInt32LE(rate, 24)
  header.writeUInt32LE(rate * 2, 28)
  header.writeUInt16LE(2, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(data.length, 40)
  return Buffer.concat([header, data])
}

function writeSharedAssets(clientDir, urlRoot = '/_lastro', buildId = '') {
  const shared = path.join(clientDir, 'shared')
  const vendor = path.join(clientDir, 'vendor')
  fs.mkdirSync(path.join(shared, 'fonts'), { recursive: true })
  fs.mkdirSync(vendor, { recursive: true })
  const files = path.join(pkgDir('@fontsource/roboto'), 'files')
  const faces = fontFaces()
  fs.writeFileSync(path.join(shared, 'base.css'), baseCss(urlRoot, faces, buildId))
  for (const file of fs.readdirSync(files).filter((f) => f.endsWith('.woff2'))) fs.copyFileSync(path.join(files, file), path.join(shared, 'fonts', file))
  fs.copyFileSync(path.join(files, 'roboto-latin-400-normal.woff2'), path.join(shared, 'fonts', 'roboto-400.woff2'))
  fs.copyFileSync(path.join(files, 'roboto-latin-700-normal.woff2'), path.join(shared, 'fonts', 'roboto-700.woff2'))
  fs.copyFileSync(path.join(files, 'roboto-latin-400-italic.woff2'), path.join(shared, 'fonts', 'roboto-400i.woff2'))
  fs.writeFileSync(path.join(shared, 'logo.png'), makeLogo())
  fs.writeFileSync(path.join(shared, 'chime.wav'), makeChime())
  fs.writeFileSync(path.join(shared, 'receipt.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Lastro receipt</title></head><body><p>Thank you for waiting. This receipt is proof that you waited.</p></body></html>')
  fs.writeFileSync(path.join(shared, 'analytics.js'), '/* Lastro Analytics: measures how long you waited, then waits some more. */\nwindow.__LASTRO_ANALYTICS__ = true;\n' + '// '.concat(n.repeat('x', 78), '\n').repeat(400))
  // underscore is loaded first so that lodash can have the global underscore afterwards.
  const vendors = [
    ['underscore.js', 'underscore', 'underscore-umd.js'],
    ['rxjs.js', 'rxjs', 'dist/bundles/rxjs.umd.js'],
    ['async.js', 'async', 'dist/async.js'],
    ['moment.js', 'moment', 'min/moment-with-locales.js'],
    ['lodash.js', 'lodash', 'lodash.js'],
    ['babel.js', '@babel/standalone', 'babel.min.js'],
  ]
  for (const [out, pkg, file] of vendors) fs.copyFileSync(path.join(pkgDir(pkg), file), path.join(vendor, out))
  return vendors.map(([out]) => `${urlRoot}/vendor/${out}`)
}

async function bundlePolyfills(root, entrySpec) {
  const esbuild = require('esbuild')
  const entry = require.resolve(entrySpec, { paths: [root] })
  const result = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2015',
    write: false,
    sourcemap: 'inline',
    sourcesContent: true,
    logLevel: 'silent',
  })
  return result.outputFiles[0].text
}

function minifyCss(files) {
  const { transform } = require('lightningcss')
  return files.map((file) => transform({ filename: file, code: fs.readFileSync(file), minify: true }).code)
}

module.exports = { writeSharedAssets, bundlePolyfills, minifyCss }
