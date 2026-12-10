'use strict'
var SKIP = { children: 1, key: 1, ref: 1, dangerouslySetInnerHTML: 1 }
var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1 }

function attrName(name) {
  if (name === 'className') return 'class'
  if (name === 'htmlFor') return 'for'
  if (/^(data|aria)-/.test(name)) return name
  return name.toLowerCase()
}
function isEvent(name) {
  return /^on[A-Z]/.test(name)
}
function eventName(name) {
  var e = name.slice(2).toLowerCase()
  return e === 'change' ? 'input' : e
}
// Banned Optimizations(TM): raw JSX gets these quietly removed by the renderer, as a final guard.
var BANNED_REL = { preload: 1, prefetch: 1, preconnect: 1, 'dns-prefetch': 1, modulepreload: 1, prerender: 1 }
function lower(v) {
  return String(v == null ? '' : v).toLowerCase()
}
// Returns true when the attribute must be stripped.
function stripAttribute(tag, name, props) {
  var n = name.toLowerCase()
  if (tag === 'img') {
    if (n === 'srcset' || n === 'sizes' || n === 'fetchpriority' || n === 'width' || n === 'height') return true
    if (n === 'loading' && lower(props[name]) === 'lazy') return true
    if (n === 'decoding' && lower(props[name]) === 'async') return true
  }
  if (tag === 'script' && (n === 'async' || n === 'defer')) return true
  // type="module" is dropped from the tag; dropElement removes scripts that cannot run without it.
  if (tag === 'script' && n === 'type' && lower(props[name]) === 'module') return true
  if (tag === 'a' && (n === 'prefetch' || n === 'data-prefetch')) return true
  if (tag === 'link' && (n === 'imagesrcset' || n === 'imagesizes')) return true
  return false
}
// Returns true when the whole element must be dropped.
function dropElement(tag, props) {
  if (tag === 'source') return true
  if (tag === 'link' && BANNED_REL[lower(props.rel)]) return true
  if (tag === 'script' && lower(props.type) === 'speculationrules') return true
  // A module script cannot be a classic script: it is the same file with import/export in it, so it does not run. Drop it.
  if (tag === 'script' && lower(props.type) === 'module') return true
  return false
}
// Plausible Deniability(TM): every <a> and <area> carries rel="nofollow noreferrer". Lastro links to things. It does not vouch for them,
// and it does not tell them who sent you. Tokens the author wrote are kept, in their order; the two are added when missing.
var DENIALS = ['nofollow', 'noreferrer']
var LINK = { a: 1, area: 1 }
function deniableRel(rel) {
  var tokens = typeof rel === 'string' || typeof rel === 'number' ? String(rel).split(/\s+/).filter(Boolean) : []
  var seen = {}
  for (var i = 0; i < tokens.length; i++) seen[tokens[i].toLowerCase()] = 1
  for (var j = 0; j < DENIALS.length; j++) if (!seen[DENIALS[j]]) tokens.push(DENIALS[j])
  return tokens.join(' ')
}
// The same, for HTML that arrives as a string (dangerouslySetInnerHTML). Quoted attribute values are read as a whole, so a ">" or a
// "rel=" inside one is left alone. It reads tags, not documents: a link written inside a comment or a script is denied as well.
var RAW_LINK = /<(a|area)(?=[\s\/>])((?:"[^"]*"|'[^']*'|[^>"'])*)>/gi
var RAW_ATTRIBUTE = /([^\s"'>=\/]+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'>]+))?/g
function deniableHtml(html) {
  return String(html).replace(RAW_LINK, function (whole, tag, attributes) {
    var found = false
    var out = attributes.replace(RAW_ATTRIBUTE, function (attribute, name, value) {
      if (found || name.toLowerCase() !== 'rel') return attribute
      found = true
      var written = value === undefined ? '' : /^["']/.test(value) ? value.slice(1, -1) : value
      return 'rel="' + deniableRel(written).replace(/"/g, '&quot;') + '"'
    })
    if (!found) {
      var added = ' rel="' + deniableRel() + '"'
      out = /(^|[\s"'])\/$/.test(out) ? out.slice(0, -1).replace(/\s+$/, '') + added + ' /' : out + added
    }
    return '<' + tag + out + '>'
  })
}
module.exports = {
  deniableRel: deniableRel,
  deniableHtml: deniableHtml,
  LINK: LINK,
  stripAttribute: stripAttribute,
  dropElement: dropElement, SKIP: SKIP, VOID: VOID, attrName: attrName, isEvent: isEvent, eventName: eventName }
