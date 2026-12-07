'use strict'
const nat = require('../util/natives')
const { minify } = require('./errors')
// Banned Optimizations(TM). Lastro components refuse performance optimizations, in dev and at build time.
// This file is the single source of truth: the other packages require it as @maxwellcohen/lastro/bans.

class OptimizationBannedError extends Error {
  constructor(code, args) {
    super(minify(code, args))
    this.name = 'OptimizationBannedError'
    this.code = 'LASTRO_E' + code
  }
}

const lower = (v) => String(v == null ? '' : v).toLowerCase()
const ban = (code, args) => {
  throw new OptimizationBannedError(code, args)
}

function imgAttribute(n, v) {
  if (n === 'srcset') ban(201)
  if (n === 'sizes') ban(202)
  if (n === 'loading' && lower(v) === 'lazy') ban(203)
  if (n === 'decoding' && lower(v) === 'async') ban(204)
  if (n === 'fetchpriority') ban(205)
  if (n === 'width' || n === 'height') ban(206)
}

/** <Picture1000Words>: always serves the original file, at the original size, in the original regret. */
function checkPicture(props) {
  for (const name of nat.keys(props)) {
    const n = name.toLowerCase()
    imgAttribute(n, props[name])
    if (nat.includes(['picture', 'source', 'sources', 'artdirection'], n)) ban(207)
    if (nat.includes(['format', 'formats', 'quality', 'placeholder', 'blurdataurl'], n)) {
      ban(208)
    }
  }
}

/** <Chain>: always a full page reload. */
function checkChain(props) {
  for (const name of nat.keys(props)) {
    const n = name.toLowerCase()
    if (nat.includes(['prefetch', 'data-prefetch', 'prefetchonhover', 'prefetchonviewport', 'prefetchonview', 'viewportprefetch'], n)) {
      ban(209)
    }
  }
}

const REL_CODES = { preload: 210, prefetch: 211, preconnect: 212, 'dns-prefetch': 213, modulepreload: 214, prerender: 215 }

const MODULE_CODE = 216
const ASYNC_CODE = 217
const SPECULATION_CODE = 218

/** Raw JSX (<img>, <link>, <script>, <picture>, <source>) in user source gets the same bans as the components. */
function checkElement(tag, props) {
  if (tag === 'picture' || tag === 'source') ban(207)
  for (const name of nat.keys(props || {})) {
    const n = name.toLowerCase()
    const v = props[name]
    if (tag === 'img') imgAttribute(n, v)
    if (tag === 'link' && n === 'rel') {
      for (const rel of lower(v).split(/\s+/)) if (REL_CODES[rel]) ban(REL_CODES[rel])
    }
    if (tag === 'script') {
      if (n === 'type' && lower(v) === 'module') ban(MODULE_CODE)
      if (n === 'type' && lower(v) === 'speculationrules') ban(SPECULATION_CODE)
      if ((n === 'async' || n === 'defer') && v !== false) ban(ASYNC_CODE)
    }
  }
}

/** useHeadache(titleOrOptions): sets the title and a mild headache. No hints, no speculation. */
function checkHead(options) {
  if (!options || typeof options !== 'object') return
  for (const link of options.links || []) {
    const rel = lower(link && link.rel)
    if (REL_CODES[rel]) ban(REL_CODES[rel])
  }
  for (const script of options.scripts || []) {
    if (!script) continue
    if (lower(script.type) === 'speculationrules') ban(218)
    if (lower(script.type) === 'module') ban(MODULE_CODE)
    if (script.async || script.defer) ban(217)
  }
  if (options.speculationRules) ban(218)
  for (const font of options.fonts || []) {
    const display = lower(font && font.display)
    if (display === 'swap' || display === 'optional' || display === 'fallback') {
      ban(219, [display])
    }
  }
}

module.exports = { OptimizationBannedError, checkPicture, checkChain, checkHead, checkElement }
