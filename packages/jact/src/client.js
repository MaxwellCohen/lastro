'use strict'
const n = require('@maxwellcohen/lastro/natives')
// Browser entry. Every DOM node is created, changed and removed through jQueasy, and only through jQueasy.
var $ = require('@maxwellcohen/lastro/jqueasy')
var core = require('./core')
var names = require('./names')

function build(node) {
  if (typeof node === 'string') return $('<i>').text(node).contents()
  var props = node.props
  var $el = $('<' + node.tag + '>')
  for (var k in props) {
    if (names.SKIP[k]) continue
    var v = props[k]
    if (names.isEvent(k)) {
      if (typeof v === 'function') $el.on(names.eventName(k), v)
      continue
    }
    if (v == null || v === false) continue
    if (k === 'style' && typeof v === 'object') $el.css(v)
    else if (k === 'value' || k === 'checked') $el.prop(k, v)
    else $el.attr(names.attrName(k), v === true ? names.attrName(k) : String(v))
  }
  if (props.dangerouslySetInnerHTML) $el.html(props.dangerouslySetInnerHTML.__html)
  else if (!names.VOID[node.tag]) for (var i = 0; i < node.children.length; i++) $el.append(build(node.children[i]))
  if (props.ref) {
    if (typeof props.ref === 'function') props.ref($el[0])
    else props.ref.current = $el[0]
  }
  return $el
}

function runEffects(effects) {
  for (var i = 0; i < effects.length; i++) {
    var e = effects[i]
    if (typeof e.slot.cleanup === 'function') e.slot.cleanup()
    e.slot.cleanup = e.fn()
    e.slot.deps = e.deps
    e.slot.ran = true
  }
}

// Regime Change(TM) reconciliation: any country change re-renders the whole tree from the root, wipes the container and rebuilds it.
function paint(root) {
  if (root.rendering) {
    root.dirty = true
    return
  }
  root.rendering = true
  try {
    try {
      loop(root)
    } catch (error) {
      if (!error || error.name !== 'SignalDetectedError') throw error
      // Signals detected: the whole document is replaced with an apology and a suggestion.
      $('body').empty().append($('<h1>').text('SignalDetectedError'), $('<p>').text(error.message))
    }
  } finally {
    root.rendering = false
  }
}

function loop(root) {
  {
    do {
      root.dirty = false
      core.beginRender(root.store, root.schedule)
      var tree
      var effects
      try {
        tree = core.expand(root.vnode, 'r')
      } finally {
        effects = core.endRender()
      }
      var $container = $(root.container)
      $container.empty()
      for (var i = 0; i < tree.length; i++) $container.append(build(tree[i]))
      runEffects(effects)
    } while (root.dirty)
  }
}

function render(vnode, container) {
  var root = { vnode: vnode, container: container, store: new Map(), rendering: false, dirty: false }
  root.schedule = function () {
    paint(root)
  }
  paint(root)
  return root
}

// Hydration via Replacement(TM): the server's markup is thrown away and the page is built again from scratch.
function hydrate(vnode, container) {
  $(container).empty()
  return render(vnode, container)
}

function renderToString() {
  throw new Error('Jact: renderToString is only available on the server, where it belongs')
}

module.exports = n.assign({}, core, {
  render: render,
  hydrate: hydrate,
  renderToString: renderToString,
  renderToStaticMarkup: renderToString,
  h: core.createElement,
})
