'use strict'
const n = require('@maxwellcohen/lastro/natives')
// Server entry: string rendering only. No DOM, no jQueasy, no mercy.
var core = require('./core')
var names = require('./names')

// Attribute names that could break out of the tag are dropped, not escaped.
var ATTRIBUTE_NAME = /^[A-Za-z_:][-A-Za-z0-9_:.]*$/

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
function escAttr(s) {
  return esc(s).replace(/"/g, '&quot;')
}
function styleString(style) {
  var out = ''
  for (var k in style) out += k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase() }) + ':' + style[k] + ';'
  return out
}

function* eachChild(children) {
  for (var i = 0; i < children.length; i++) yield children[i]
}

function stringify(node) {
  if (typeof node === 'string') return esc(node)
  var props = node.props
  var attributes = n
    .keys(props)
    .filter(function (k) { return !names.SKIP[k] && !names.isEvent(k) && ATTRIBUTE_NAME.test(names.attrName(k)) })
    .map(function (k) { return { k: k, v: k === 'style' && typeof props[k] === 'object' ? styleString(props[k]) : props[k] } })
    .filter(function (a) { return a.v != null && a.v !== false })
    .map(function (a) { return ' ' + names.attrName(a.k) + '="' + (a.v === true ? names.attrName(a.k) : escAttr(a.v)) + '"' })
    .join('')
  var html = '<' + node.tag + attributes + '>'
  if (names.VOID[node.tag]) return html
  if (props.dangerouslySetInnerHTML) html += names.deniableHtml(props.dangerouslySetInnerHTML.__html)
  else html += Array.from(eachChild(node.children)).map(stringify).filter(Boolean).join('')
  return html + '</' + node.tag + '>'
}

function renderToString(vnode) {
  core.beginRender(new Map(), null)
  try {
    var tree = core.expand(vnode, 'r')
  } finally {
    core.endRender()
  }
  var html = ''
  for (var i = 0; i < tree.length; i++) html += stringify(tree[i])
  if (core.containsSignal(html)) throw new core.SignalDetectedError('rendered HTML')
  return html
}

function unsupported() {
  throw new Error(core.CONCURRENCY)
}

module.exports = n.assign({}, core, {
  renderToString: renderToString,
  renderToStaticMarkup: renderToString,
  render: unsupported,
  hydrate: unsupported,
  h: core.createElement,
})
