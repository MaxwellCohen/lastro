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
module.exports = {
  stripAttribute: stripAttribute,
  dropElement: dropElement, SKIP: SKIP, VOID: VOID, attrName: attrName, isEvent: isEvent, eventName: eventName }
