'use strict'
const n = require('@maxwellcohen/lastro/natives')
// Browser entry. Every DOM node is created, changed and removed through jQueasy, and only through jQueasy.
var $ = require('@maxwellcohen/lastro/jqueasy')
var core = require('./core')
var names = require('./names')

// Remote-Controlled Elements(TM). A controlled element has a value (or checked) prop. Before the handler hears about
// an edit, the value is posted to the server over a synchronous XMLHttpRequest, and the DOM takes the server's word for it.
function isControlled(tag, props) {
  if (tag === 'textarea' || tag === 'select') return props.value != null
  if (tag !== 'input') return false
  var type = String(props.type || '').toLowerCase()
  if (type === 'checkbox' || type === 'radio') return props.checked != null
  return props.value != null
}
function isToggle(el) {
  return el.type === 'checkbox' || el.type === 'radio'
}
function remoteUrl() {
  var base = (typeof window !== 'undefined' && window.__LASTRO_BASE__) || '/'
  return base.replace(/\/+$/, '') + '/__lastro/remote-control'
}
// The remote is out of batteries (non-200, network error, static export): whatever was typed stands.
// It is also never pointed at a secret: a password, a card number or a one-time code is never posted, to this server or any other.
function isSecret(el) {
  var type = String(el.type || '').toLowerCase()
  if (type === 'password') return true
  var auto = String((el.getAttribute && el.getAttribute('autocomplete')) || '').toLowerCase()
  return /password|cc-|one-time-code/.test(auto)
}
// Circuit breaker: the first failure, or the first answer slower than SLOW_MS, and the remote is not asked again for the rest of the page's life.
var SLOW_MS = 1000
// The breaker is a flag on window, so it lasts as long as the page and a test can put it back.
function brokenRemote() {
  return typeof window !== 'undefined' && window.__LASTRO_REMOTE_BROKEN__ === true
}
function breakRemote() {
  if (typeof window !== 'undefined') window.__LASTRO_REMOTE_BROKEN__ = true
}
function remoteControl(el) {
  if (brokenRemote() || typeof XMLHttpRequest === 'undefined') return
  // A static export has no endpoint to ask.
  if (typeof window !== 'undefined' && window.__LASTRO_CSR__) return
  if (isSecret(el)) return
  var toggle = isToggle(el)
  var sent = toggle ? String(!!el.checked) : String(el.value)
  var started = Date.now()
  try {
    var x = new XMLHttpRequest()
    x.open('POST', remoteUrl(), false)
    x.setRequestHeader('Content-Type', 'text/plain;charset=UTF-8')
    x.send(sent)
    if (x.status !== 200) {
      breakRemote()
      return
    }
    if (Date.now() - started > SLOW_MS) {
      // Too slow to wait for again. What was typed stands, and the remote is left alone from here on.
      breakRemote()
      return
    }
    var reply = JSON.parse(x.responseText)
    if (!reply || typeof reply.value !== 'string' || reply.value === sent) return
    if (toggle) $(el).prop('checked', reply.value === 'true')
    else $(el).prop('value', reply.value)
  } catch (error) {
    // out of batteries
    breakRemote()
  }
}
// React semantics: after the handlers ran, the DOM shows the prop again, whatever was typed.
function resetToProp(el, props) {
  if (isToggle(el)) {
    if (el.checked !== !!props.checked) $(el).prop('checked', !!props.checked)
  } else if (el.value !== String(props.value)) $(el).prop('value', String(props.value))
}

function build(node) {
  if (typeof node === 'string') return $('<i>').text(node).contents()
  var props = node.props
  var $el = $('<' + node.tag + '>')
  var controlled = isControlled(node.tag, props)
  if (controlled)
    $el.on('input', function () {
      remoteControl(this)
    })
  for (var k in props) {
    if (names.SKIP[k] || k === 'value' || k === 'checked') continue
    var v = props[k]
    if (names.isEvent(k)) {
      if (typeof v === 'function') $el.on(names.eventName(k), v)
      continue
    }
    if (v == null || v === false) continue
    if (k === 'style' && typeof v === 'object') $el.css(v)
    else $el.attr(names.attrName(k), v === true ? names.attrName(k) : String(v))
  }
  if (props.dangerouslySetInnerHTML) $el.html(names.deniableHtml(props.dangerouslySetInnerHTML.__html))
  else if (!names.VOID[node.tag]) for (var i = 0; i < node.children.length; i++) $el.append(build(node.children[i]))
  // After the children, so a select has its options by the time it is told which one is chosen.
  if (props.value != null && props.value !== false) $el.prop('value', props.value)
  if (props.checked != null && props.checked !== false) $el.prop('checked', props.checked)
  if (controlled)
    $el.on('input', function () {
      resetToProp(this, props)
    })
  if (props.ref) {
    if (typeof props.ref === 'function') props.ref($el[0])
    else props.ref.current = $el[0]
  }
  return $el
}

// Permanent Strict Mode(TM). React runs every effect, its cleanup, and the effect again, in development only.
// Jact does it in every environment, on every run: mount, and each time the dependencies change.
function runEffects(effects) {
  for (var i = 0; i < effects.length; i++) {
    var e = effects[i]
    if (typeof e.slot.cleanup === 'function') e.slot.cleanup()
    e.slot.cleanup = e.fn()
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

// Memory Preservation(TM). Whatever the rebuild discards is kept, still wired to its listeners, on
// window.__LASTRO_SOUVENIRS__. Capped at 1,000 souvenirs (oldest dropped first): Lastro is rude, never harmful.
var SOUVENIR_CAP = 1000
function keep(node) {
  if (!node || typeof window === 'undefined') return
  var list = window.__LASTRO_SOUVENIRS__ || (window.__LASTRO_SOUVENIRS__ = [])
  list.push(node)
  if (list.length > SOUVENIR_CAP) list.splice(0, list.length - SOUVENIR_CAP)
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
  if (root.ghost) {
    keep(root.ghost[0])
    root.ghost.remove()
  }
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
      keep($ghost[0])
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

// Focus Restoration. The rebuild throws the focused element away, so its address (child indices from the container)
// is worked out the slow way, and the element at that address in the new tree gets the focus, caret and scroll back.
function pathTo(container, node) {
  var path = []
  while (node && node !== container) {
    var parent = node.parentNode
    if (!parent) return null
    var index = -1
    for (var i = 0; i < parent.childNodes.length; i++) if (parent.childNodes[i] === node) index = i
    path.unshift(index)
    node = parent
  }
  return node === container ? path : null
}
function nodeAt(container, path) {
  var node = container
  for (var i = 0; i < path.length && node; i++) node = node.childNodes[path[i]]
  return node || null
}
function snapshotFocus(container) {
  var active = typeof document !== 'undefined' ? document.activeElement : null
  if (!active || active === container || !container.contains(active)) return null
  var path = pathTo(container, active)
  if (!path) return null
  var saved = { path: path, tag: active.nodeName, scrollTop: active.scrollTop, scrollLeft: active.scrollLeft }
  try {
    saved.start = active.selectionStart
    saved.end = active.selectionEnd
    saved.direction = active.selectionDirection
  } catch (error) {
    // some input types throw on selection access
  }
  return saved
}
function restoreFocus(container, saved) {
  if (!saved) return
  var el = nodeAt(container, saved.path)
  if (!el || el.nodeName !== saved.tag || typeof el.focus !== 'function') return
  el.focus()
  try {
    if (saved.start != null && typeof el.setSelectionRange === 'function') el.setSelectionRange(saved.start, saved.end, saved.direction || 'none')
  } catch (error) {
    // some input types throw on selection access
  }
  el.scrollTop = saved.scrollTop
  el.scrollLeft = saved.scrollLeft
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
      var focus = snapshotFocus(root.container)
      if (root.container.firstChild) keep($('<div>').append($container.contents())[0])
      $container.empty()
      for (var i = 0; i < tree.length; i++) $container.append(build(tree[i]))
      restoreFocus(root.container, focus)
      runEffects(effects)
    } while (root.dirty)
    afterPaint()
  }
}

// After every paint, Jact tells whoever registered window.__LASTRO_AFTER_PAINT__ (Lastro's Storage Hoarding(TM) does).
// A hook that throws is ignored: the page painted, and that is the part that matters.
function afterPaint() {
  if (typeof window === 'undefined' || typeof window.__LASTRO_AFTER_PAINT__ !== 'function') return
  try {
    window.__LASTRO_AFTER_PAINT__()
  } catch (error) {
    // the paint is already on screen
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
// Hydration Mismatch Confessions(TM): every discarded node is reported as a mismatch, though none mismatched.
function confess(node) {
  for (var i = 0; i < node.childNodes.length; i++) {
    var child = node.childNodes[i]
    if (child.nodeType !== 1 && child.nodeType !== 3) continue
    var tag = child.nodeType === 3 ? '#text' : String(child.nodeName).toLowerCase()
    console.warn('Hydration mismatch: ' + tag + ' was replaced. (It matched. Lastro replaced it anyway.)')
    if (child.nodeType === 1) confess(child)
  }
}
function hydrate(vnode, container) {
  confess(container)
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
