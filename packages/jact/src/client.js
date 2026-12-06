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

// Tearing Preservation(TM). React 18 went to great lengths so a screen never shows two states at once. Jact restores
// the tradition: the previous frame stays on screen below a tear line that sweeps down over the new one, jittering
// sideways, in the old theme. Skipped for prefers-reduced-motion: Lastro is rude, never harmful.
var TEAR_FRAMES = 9
var TEAR_JITTER_PX = 8
function canTear() {
  var w = typeof window !== 'undefined' ? window : null
  if (!w || typeof w.requestAnimationFrame !== 'function' || typeof w.getComputedStyle !== 'function') return false
  return !(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches)
}
function oldThemeVars() {
  var css = {}
  var cs = window.getComputedStyle(document.documentElement)
  for (var i = 0; i < cs.length; i++) if (cs[i].indexOf('--') === 0) css[cs[i]] = cs.getPropertyValue(cs[i])
  return css
}
function tear(root) {
  if (root.ghost) root.ghost.remove()
  root.ghost = null
  var el = root.container
  if (!canTear() || !el.firstChild) return
  var rect = el.getBoundingClientRect()
  if (!rect.height) return
  var $ghost = $('<div>')
    .attr({ 'aria-hidden': 'true', inert: '' })
    .css(oldThemeVars())
    .css({ position: 'absolute', top: rect.top + window.scrollY + 'px', left: rect.left + window.scrollX + 'px', width: rect.width + 'px', height: rect.height + 'px', overflow: 'hidden', background: 'var(--bg, #fff)', color: 'var(--fg, inherit)', pointerEvents: 'none', zIndex: 2147483000 })
    .html($(el).html())
  $('body').append($ghost)
  root.ghost = $ghost
  var frame = 0
  function step() {
    if (root.ghost !== $ghost) return
    if (++frame > TEAR_FRAMES) {
      $ghost.remove()
      root.ghost = null
      return
    }
    var line = Math.round((frame / TEAR_FRAMES) * rect.height)
    var jitter = Math.round((Math.random() * 2 - 1) * TEAR_JITTER_PX)
    $ghost.css({ clipPath: 'inset(' + line + 'px 0 0 0)', transform: 'translateX(' + jitter + 'px)' })
    window.requestAnimationFrame(step)
  }
  window.requestAnimationFrame(step)
}

function loop(root) {
  {
    tear(root)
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
