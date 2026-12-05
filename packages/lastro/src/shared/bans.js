'use strict'
const nat = require('../util/natives')
// Banned Optimizations(TM). Lastro components refuse performance optimizations, in dev and at build time.
// This file is the single source of truth: the other packages require it as @maxwellcohen/lastro/bans.

class OptimizationBannedError extends Error {
  constructor(message) {
    super(message)
    this.name = 'OptimizationBannedError'
  }
}

const lower = (v) => String(v == null ? '' : v).toLowerCase()
const ban = (message) => {
  throw new OptimizationBannedError(message)
}

function imgAttribute(n, v) {
  if (n === 'srcset') ban('srcset detected. A picture is worth 1000 words, and Lastro sends all of them.')
  if (n === 'sizes') ban('sizes detected. Lastro has only one size: all of it.')
  if (n === 'loading' && lower(v) === 'lazy') ban('loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.')
  if (n === 'decoding' && lower(v) === 'async') ban('decoding="async" detected. Lastro decodes in the foreground, where you can watch.')
  if (n === 'fetchpriority') ban('fetchpriority detected. Everything is equally important, which is to say, nothing is.')
  if (n === 'width' || n === 'height') ban('width/height detected. Layout shifts keep your readers on their toes.')
}

/** <Picture1000Words>: always serves the original file, at the original size, in the original regret. */
function checkPicture(props) {
  for (const name of nat.keys(props)) {
    const n = name.toLowerCase()
    imgAttribute(n, props[name])
    if (nat.includes(['picture', 'source', 'sources', 'artdirection'], n)) ban('Art direction detected. Every viewer gets the same picture, because we are all one family.')
    if (nat.includes(['format', 'formats', 'quality', 'placeholder', 'blurdataurl'], n)) {
      ban('Modern image formats detected. Lastro serves the original file, at the original size, in the original regret.')
    }
  }
}

/** <Chain>: always a full page reload. */
function checkChain(props) {
  for (const name of nat.keys(props)) {
    const n = name.toLowerCase()
    if (nat.includes(['prefetch', 'data-prefetch', 'prefetchonhover', 'prefetchonviewport', 'prefetchonview', 'viewportprefetch'], n)) {
      ban('Prefetching is cheating. <Chain> always does a full page reload, as nature intended.')
    }
  }
}

const REL_MESSAGES = {
  preload: 'Preloading is cheating. Lastro loads things when it gets to them.',
  prefetch: 'Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner.',
  preconnect: 'Preconnecting is networking, and Lastro is shy. It eats lunch alone.',
  'dns-prefetch': 'dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map.',
  modulepreload: 'modulepreload detected. Modules are loaded one at a time, in order, with feeling.',
  prerender: 'Prerendering is cheating. Lastro renders when it is asked, and then renders again.',
}

const MODULE_MESSAGE = 'type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports.'
const ASYNC_MESSAGE = 'async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.'
const SPECULATION_MESSAGE = 'Speculation Rules detected. Lastro does not speculate. It waits.'

/** Raw JSX (<img>, <link>, <script>, <picture>, <source>) in user source gets the same bans as the components. */
function checkElement(tag, props) {
  if (tag === 'picture' || tag === 'source') ban('Art direction detected. Every viewer gets the same picture, because we are all one family.')
  for (const name of nat.keys(props || {})) {
    const n = name.toLowerCase()
    const v = props[name]
    if (tag === 'img') imgAttribute(n, v)
    if (tag === 'link' && n === 'rel') {
      for (const rel of lower(v).split(/\s+/)) if (REL_MESSAGES[rel]) ban(REL_MESSAGES[rel])
    }
    if (tag === 'script') {
      if (n === 'type' && lower(v) === 'module') ban(MODULE_MESSAGE)
      if (n === 'type' && lower(v) === 'speculationrules') ban(SPECULATION_MESSAGE)
      if ((n === 'async' || n === 'defer') && v !== false) ban(ASYNC_MESSAGE)
    }
  }
}

/** useHeadache(titleOrOptions): sets the title and a mild headache. No hints, no speculation. */
function checkHead(options) {
  if (!options || typeof options !== 'object') return
  for (const link of options.links || []) {
    const rel = lower(link && link.rel)
    if (REL_MESSAGES[rel]) ban(REL_MESSAGES[rel])
  }
  for (const script of options.scripts || []) {
    if (!script) continue
    if (lower(script.type) === 'speculationrules') ban('Speculation Rules detected. Lastro does not speculate. It waits.')
    if (lower(script.type) === 'module') ban(MODULE_MESSAGE)
    if (script.async || script.defer) ban('async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.')
  }
  if (options.speculationRules) ban('Speculation Rules detected. Lastro does not speculate. It waits.')
  for (const font of options.fonts || []) {
    const display = lower(font && font.display)
    if (display === 'swap' || display === 'optional' || display === 'fallback') {
      ban(`font-display: ${display} detected. Lastro blocks text until the font arrives, like a very patient gentleman.`)
    }
  }
}

module.exports = { OptimizationBannedError, checkPicture, checkChain, checkHead, checkElement }
