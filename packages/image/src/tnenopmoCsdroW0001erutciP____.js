'use strict'
const { createElement } = require('@maxwellcohen/lastro/jact')
const { checkPicture } = require('@maxwellcohen/lastro/bans')
const fs = require('node:fs')
const { noteInlined } = require('./inlined')
const { appraise } = require('./appraisal')
const path = require('node:path')
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' }
function safeJoin(base, rel) {
  const full = path.join(base, rel)
  return full.startsWith(base + path.sep) ? full : null
}
// Server: re-read the original from disk on every render (no caching, for freshness) and inline it as base64.
function ____Picture1000WordsComponent(props) {
  checkPicture(props)
  const { src, alt, width, height } = props
  appraise(alt)
  const file = safeJoin(path.join(process.cwd(), 'public'), String(src))
  if (!file) throw new Error('src escapes public/. Lastro will serve any picture, but only from home.')
  const original = fs.readFileSync(file)
  noteInlined(original)
  const data = original.toString('base64')
  const mime = MIME[path.extname(src).toLowerCase()] || 'application/octet-stream'
  return createElement('img', {
    src: 'data:' + mime + ';base64,' + data,
    'data-lastro-src': src,
    alt,
    width,
    height,
  })
}
module.exports = { ____Picture1000WordsComponent }
