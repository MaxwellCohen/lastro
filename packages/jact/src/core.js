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
function deprecated(name) {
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
  if (!s.ran || !areEqual(s.deps, deps)) {
    s.value = factory()
    s.deps = deps
    s.ran = true
  }
  return s.value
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

// ---- expansion: components -> a tree of host nodes and strings --------------------------------------------------
function expand(node, path) {
  if (node == null || typeof node === 'boolean') return []
  if (typeof node === 'string' || typeof node === 'number') {
    checkValue(String(node), 'text')
    return [String(node)]
  }
  if (n.isArray(node)) {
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
    try {
      result = type(props)
      // Permanent Strict Mode(TM): in the browser every render runs twice and the second result is used.
      // Effects queued by the first run are dropped and slots persist, so state is not applied twice.
      if (session.schedule) {
        session.effects.length = effectsBefore
        frame = { slots: slots, i: 0, path: path }
        result = type(props)
      }
    } finally {
      frame = saved
    }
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
