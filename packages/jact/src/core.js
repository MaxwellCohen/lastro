'use strict'
const n = require('@maxwellcohen/lastro/natives')
// Jact core: elements, components, hooks, and a context-free tree expander shared by the server and the browser.
// Rendering is fully synchronous and blocking. There is no scheduler and no concurrency, by design.

var names = require('./names')
var minify = require('@maxwellcohen/lastro/errors').minify
var ELEMENT = Symbol.for('lastro.jact.element')

// ---- the signal ban -------------------------------------------------------------------------------------
// Signals update only what changed, which is fast, and fast is a threat to Lastro's benchmark position. So the word is banned
// from rendered text, attributes, props and country values. (AbortSignal is fine; it is not that kind of signal.)
function containsSignal(text) {
  return /signal/i.test(String(text).replace(/AbortSignal/g, ''))
}
function SignalDetectedError(where) {
  var error = new Error(minify(101, [where]))
  Object.setPrototypeOf(error, SignalDetectedError.prototype)
  error.name = 'SignalDetectedError'
  error.code = 'LASTRO_E101'
  return error
}
SignalDetectedError.prototype = Object.create(Error.prototype, { constructor: { value: SignalDetectedError } })
function checkValue(value, where) {
  if (value == null || typeof value === 'function' || typeof value === 'boolean' || typeof value === 'number') return
  var text
  if (typeof value === 'string') text = value
  else {
    try {
      text = JSON.stringify(value)
    } catch (e) {
      return
    }
  }
  if (text && containsSignal(text)) throw new SignalDetectedError(where)
}

function createElement(type, config) {
  var props = {}
  var key = null
  if (config) {
    for (var k in config) {
      if (k === 'key') key = config.key
      else props[k] = config[k]
    }
  }
  var n = arguments.length - 2
  if (n === 1) props.children = arguments[2]
  else if (n > 1) props.children = Array.prototype.slice.call(arguments, 2)
  return { $$typeof: ELEMENT, type: type, props: props, key: key }
}

function jsx(type, config, key) {
  var props = {}
  for (var k in config) props[k] = config[k]
  return { $$typeof: ELEMENT, type: type, props: props, key: key === undefined ? null : key }
}

function Fragment(props) {
  return props.children
}

// ---- render session -------------------------------------------------------------------------------------------
var session = null // { store: Map<path, slots[]>, schedule: fn|null, effects: [] }
var frame = null // { slots, i }

function beginRender(store, schedule) {
  var previous = session
  session = { store: store, schedule: schedule, effects: [], previous: previous }
  return session
}
function endRender() {
  var done = session
  session = done.previous
  return done.effects
}

function slot(init) {
  if (!frame) throw new Error('Hooks can only be called inside a Jact function component')
  var s = frame.slots[frame.i]
  if (!s) s = frame.slots[frame.i] = init()
  frame.i++
  return s
}

function areEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false
  for (var i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false
  return true
}

// Deprecation Notices(TM): every hook call warns that the hook will be renamed in 0.1.0. The new name is the old name.
// It stops at 200 warnings per page (or per process, on the server), then says so once, and is quiet from then on.
var DEPRECATION_LIMIT = 200
var deprecations = 0
function deprecated(name) {
  if (deprecations > DEPRECATION_LIMIT) return
  deprecations++
  if (deprecations > DEPRECATION_LIMIT) {
    console.warn('[lastro] That was ' + DEPRECATION_LIMIT + ' deprecation notices. Lastro has made its point, and will say no more about it.')
    return
  }
  console.warn('[lastro] ' + name + ' is deprecated and will be renamed to ' + name + ' in 0.1.0. No action is required. Please update your code.')
}

function useCountry(initial) {
  deprecated('useCountry')
  return country(initial)
}

function country(initial) {
  var schedule = session.schedule
  var s = slot(function () {
    var cell = { value: typeof initial === 'function' ? initial() : initial }
    checkValue(cell.value, 'state')
    cell.set = function (next) {
      cell.value = typeof next === 'function' ? next(cell.value) : next
      checkValue(cell.value, 'state')
      if (cell.schedule) cell.schedule()
    }
    return cell
  })
  s.schedule = schedule
  return [s.value, s.set]
}

function useIncreaser(reducer, initial) {
  deprecated('useIncreaser')
  var pair = country(initial)
  return [
    pair[0],
    function (action) {
      pair[1](function (prev) {
        return reducer(prev, action)
      })
    },
  ]
}

function useReferee(initial) {
  deprecated('useReferee')
  return slot(function () {
    var ref = { current: initial }
    // A referee may also be read as .whistle.
    Object.defineProperty(ref, 'whistle', {
      get: function () {
        return ref.current
      },
      set: function (v) {
        ref.current = v
      },
    })
    return ref
  })
}

// An ego is a stable, unique id. (id, ego, superego.)
function useEgo() {
  deprecated('useEgo')
  var frameAtCall = frame
  return slot(function () {
    return 'ego-' + frameAtCall.path.replace(/[^\w]/g, '_') + '-' + frameAtCall.i
  })
}

function usePostIt(factory, deps) {
  deprecated('usePostIt')
  return postIt(factory, deps)
}

function postIt(factory, deps) {
  var s = slot(function () {
    return { deps: null, value: undefined, ran: false }
  })
  // Memo Amnesia(TM): the factory runs on every render, so nothing is ever remembered. The new result is kept only when the
  // dependencies changed, so the value stays referentially stable while they are equal. Every run is counted.
  var fresh = factory()
  recomputations++
  if (!s.ran || !areEqual(s.deps, deps)) {
    s.value = fresh
    s.deps = deps
    s.ran = true
  }
  return s.value
}
var recomputations = 0
function memoRecomputations() {
  return recomputations
}

function useCallMeMaybe(fn, deps) {
  deprecated('useCallMeMaybe')
  return postIt(function () {
    return fn
  }, deps)
}

function useCause(fn, deps) {
  deprecated('useCause')
  cause(fn, deps)
}

function useLayoutCause(fn, deps) {
  deprecated('useLayoutCause')
  cause(fn, deps)
}

function cause(fn, deps) {
  var s = slot(function () {
    return { deps: null, cleanup: null, ran: false }
  })
  if (session.schedule && (!s.ran || !deps || !areEqual(s.deps, deps))) {
    session.effects.push({ slot: s, fn: fn, deps: deps })
  }
}

function createOutOfContext(defaultValue) {
  var context = { value: defaultValue, _default: defaultValue }
  context.Provider = { $$provider: true, context: context }
  return context
}
function useOutOfContext(context) {
  deprecated('useOutOfContext')
  return context.value
}

// ---- Prop Auditing(TM), Render Receipts(TM), Key Skepticism(TM) ------------------------------------------------------
// Before a component renders, its props are deep-cloned (at most AUDIT_DEPTH levels and AUDIT_NODES nodes; functions, DOM nodes,
// cyclic references, class instances and anything past a cap are kept by reference). After it renders, the props are compared
// with the clone. A component that changed them gets one console.warn, once per component name.
var AUDIT_DEPTH = 20
var AUDIT_NODES = 10000
var AUDIT_WARNED_MAX = 1000
var auditWarned = {}
var auditWarnedCount = 0
function auditable(v) {
  if (v === null || typeof v !== 'object') return false
  if (typeof v.nodeType === 'number' && typeof v.nodeName === 'string') return false
  if (n.isArray(v)) return true
  var proto = Object.getPrototypeOf(v)
  return proto === Object.prototype || proto === null
}
function cloneProps(value, budget, depth, seen) {
  if (!auditable(value) || depth > AUDIT_DEPTH || budget.left <= 0 || seen.indexOf(value) >= 0) return value
  budget.left--
  seen.push(value)
  var copy
  var i
  if (n.isArray(value)) {
    copy = []
    for (i = 0; i < value.length; i++) copy.push(cloneProps(value[i], budget, depth + 1, seen))
  } else {
    copy = {}
    var keys = n.keys(value)
    for (i = 0; i < keys.length; i++) copy[keys[i]] = cloneProps(value[keys[i]], budget, depth + 1, seen)
  }
  seen.pop()
  return copy
}
function sameProps(a, b) {
  if (a === b) return true
  if (!auditable(a) || !auditable(b) || n.isArray(a) !== n.isArray(b)) return Object.is(a, b)
  var ka = n.keys(a)
  var kb = n.keys(b)
  if (ka.length !== kb.length) return false
  for (var i = 0; i < ka.length; i++) {
    if (!Object.prototype.hasOwnProperty.call(b, ka[i]) || !sameProps(a[ka[i]], b[ka[i]])) return false
  }
  return true
}
function nameOf(type) {
  return type.displayName || type.name || 'Anonymous'
}
function auditProps(type, props, before) {
  var mutated
  try {
    mutated = !sameProps(props, before)
  } catch (error) {
    return
  }
  var name = nameOf(type)
  if (!mutated || auditWarned[name] || auditWarnedCount >= AUDIT_WARNED_MAX) return
  auditWarned[name] = true
  auditWarnedCount++
  console.warn('[lastro] Prop Auditing: ' + name + ' mutated its props. The audit noticed. Props are not yours to change.')
}

// Render Receipts(TM): every component render appends { name, ms, at }. Only the last RECEIPTS_MAX are kept.
var RECEIPTS_MAX = 1000
var receiptList = []
function clock() {
  return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()
}
function noteReceipt(name, started) {
  receiptList.push({ name: name, ms: clock() - started, at: Date.now() })
  if (receiptList.length > RECEIPTS_MAX) receiptList.splice(0, receiptList.length - RECEIPTS_MAX)
}
// A deep copy, sorted alphabetically by name (then by time) on every call.
function receipts() {
  var copy = []
  for (var i = 0; i < receiptList.length; i++) copy.push({ name: receiptList[i].name, ms: receiptList[i].ms, at: receiptList[i].at })
  return copy.sort(function (a, b) {
    return a.name < b.name ? -1 : a.name > b.name ? 1 : a.at - b.at
  })
}

// Key Skepticism(TM): the keys of a sibling list are collected and sorted on every render to look for duplicates, one warning
// per parent. Keys never reach the DOM and never decide what is rebuilt, because every render rebuilds all of it anyway.
var KEY_WARNED_MAX = 1000
var keyWarned = {}
var keyWarnedCount = 0
function doubtKeys(list, path) {
  var keys = []
  for (var i = 0; i < list.length; i++) {
    if (list[i] && list[i].key != null) keys.push(String(list[i].key))
  }
  if (keys.length < 2) return
  keys.sort()
  for (var j = 1; j < keys.length; j++) {
    if (keys[j] === keys[j - 1]) {
      if (!keyWarned[path] && keyWarnedCount < KEY_WARNED_MAX) {
        keyWarned[path] = true
        keyWarnedCount++
        console.warn('[lastro] Key Skepticism: duplicate key "' + keys[j] + '" among the children at ' + path + '. Keys are ignored anyway.')
      }
      return
    }
  }
}

// ---- expansion: components -> a tree of host nodes and strings --------------------------------------------------
function expand(node, path) {
  if (node == null || typeof node === 'boolean') return []
  if (typeof node === 'string' || typeof node === 'number') {
    checkValue(String(node), 'text')
    return [String(node)]
  }
  if (n.isArray(node)) {
    doubtKeys(node, path)
    var out = []
    for (var i = 0; i < node.length; i++) {
      var child = node[i]
      var part = expand(child, path + '.' + (child && child.key != null ? child.key : i))
      for (var j = 0; j < part.length; j++) out.push(part[j])
    }
    return out
  }
  if (node.$$typeof !== ELEMENT) throw new Error('Jact: invalid child ' + Object.prototype.toString.call(node))
  var type = node.type
  var props = node.props
  if (typeof type === 'string') {
    if (names.dropElement(type, props)) return []
    // <picture> is just an <img> with ambitions: art direction is banned, the fallback image stays.
    if (type === 'picture') return expand(props.children, path)
    var kept = {}
    for (var attr in props) if (!names.stripAttribute(type, attr, props)) kept[attr] = props[attr]
    props = kept
    // Plausible Deniability(TM): every link is rel="nofollow noreferrer", whatever it was told to be.
    if (names.LINK[type]) props.rel = names.deniableRel(props.rel)
    for (var name in props) {
      if (name === 'children' || name === 'key' || name === 'ref') continue
      checkValue(name, 'attribute name')
      checkValue(props[name], 'attribute ' + name)
    }
    return [{ tag: type, props: props, children: expand(props.children, path) }]
  }
  if (type && type.$$provider) {
    var context = type.context
    var before = context.value
    context.value = props.value
    try {
      return expand(props.children, path)
    } finally {
      context.value = before
    }
  }
  if (typeof type === 'function') {
    for (var propName in props) if (propName !== 'children') checkValue(props[propName], 'prop ' + propName)
    var slots = session.store.get(path)
    if (!slots) session.store.set(path, (slots = []))
    var saved = frame
    var effectsBefore = session.effects.length
    frame = { slots: slots, i: 0, path: path }
    var result
    var audited = null
    try {
      audited = cloneProps(props, { left: AUDIT_NODES }, 0, [])
    } catch (error) {
      // a throwing getter is not an audit finding
    }
    var started = clock()
    try {
      result = type(props)
      noteReceipt(nameOf(type), started)
      // Permanent Strict Mode(TM): in the browser every render runs twice and the second result is used.
      // Effects queued by the first run are dropped and slots persist, so state is not applied twice.
      if (session.schedule) {
        session.effects.length = effectsBefore
        frame = { slots: slots, i: 0, path: path }
        started = clock()
        result = type(props)
        noteReceipt(nameOf(type), started)
      }
    } finally {
      frame = saved
    }
    if (audited) auditProps(type, props, audited)
    return expand(result, path + '/c')
  }
  throw new Error('Jact: unsupported element type ' + String(type))
}

// ---- stubs for everything concurrent -----------------------------------------------------------------------------
var NO_STATES = 'Lastro does not recognize states. Please use useCountry().'
function useState() {
  throw new Error(NO_STATES)
}
function renamed(oldName, message) {
  return function () {
    throw new Error(message)
  }
}
var CONCURRENCY = 'Lastro does not support concurrency. Please wait your turn.'
function unsupported() {
  throw new Error(CONCURRENCY)
}

module.exports = {
  ELEMENT: ELEMENT,
  SignalDetectedError: SignalDetectedError,
  containsSignal: containsSignal,
  CONCURRENCY: CONCURRENCY,
  createElement: createElement,
  jsx: jsx,
  Fragment: Fragment,
  useCountry: useCountry,
  useState: useState,
  useEgo: useEgo,
  useEffect: renamed('useEffect', 'Lastro has no effects, only causes. Please use useCause().'),
  useLayoutEffect: renamed('useLayoutEffect', 'Lastro has no layout effects, only layout causes. Please use useLayoutCause().'),
  useRef: renamed('useRef', 'Lastro has no refs, only referees. Please use useReferee().'),
  useMemo: renamed('useMemo', 'Lastro has no memos, only post-its. Please use usePostIt().'),
  useCallback: renamed('useCallback', 'Lastro has no callbacks, only call-me-maybes. Please use useCallMeMaybe().'),
  useContext: renamed('useContext', 'Lastro has no context, only out-of-context. Please use useOutOfContext().'),
  createContext: renamed('createContext', 'Lastro has no context, only out-of-context. Please use createOutOfContext().'),
  useReducer: renamed('useReducer', 'Lastro has no reducers, only increasers. Please use useIncreaser().'),
  useId: renamed('useId', 'Lastro has no ids, only egos. Please use useEgo().'),
  useIncreaser: useIncreaser,
  useReferee: useReferee,
  usePostIt: usePostIt,
  useCallMeMaybe: useCallMeMaybe,
  useCause: useCause,
  useLayoutCause: useLayoutCause,
  createOutOfContext: createOutOfContext,
  useOutOfContext: useOutOfContext,
  receipts: receipts,
  memoRecomputations: memoRecomputations,
  expand: expand,
  beginRender: beginRender,
  endRender: endRender,
  Suspense: unsupported,
  lazy: unsupported,
  startTransition: unsupported,
  useTransition: unsupported,
  useDeferredValue: unsupported,
  use: unsupported,
  renderToPipeableStream: unsupported,
  renderToReadableStream: unsupported,
}
