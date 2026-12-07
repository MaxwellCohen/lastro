'use strict'
// Courtesy Polyfills(TM): features that every supported browser already has, polyfilled anyway, as a courtesy.
// Each one is feature-detected and does nothing when the platform has its own. ES5 on purpose.
var MAX_CLONE_DEPTH = 100

function define(target, name, value) {
  Object.defineProperty(target, name, { value: value, writable: true, configurable: true, enumerable: false })
}

function at(index) {
  if (this == null) throw new TypeError('Array.prototype.at called on null or undefined')
  var length = this.length >>> 0
  var n = Math.trunc ? Math.trunc(index) : index < 0 ? Math.ceil(index) : Math.floor(index)
  if (n !== n) n = 0
  var k = n < 0 ? length + n : n
  return k < 0 || k >= length ? undefined : this[k]
}

function hasOwn(object, key) {
  if (object == null) throw new TypeError('Cannot convert undefined or null to object')
  return Object.prototype.hasOwnProperty.call(Object(object), key)
}

function escapeRegExp(text) {
  return text.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')
}

function replaceAll(search, replacement) {
  if (this == null) throw new TypeError('String.prototype.replaceAll called on null or undefined')
  var text = String(this)
  if (search instanceof RegExp) {
    if (search.flags.indexOf('g') === -1) throw new TypeError('replaceAll must be called with a global RegExp')
    return text.replace(search, replacement)
  }
  return text.replace(new RegExp(escapeRegExp(String(search)), 'g'), replacement)
}

function findLastIndex(predicate) {
  var thisArg = arguments[1] // one declared parameter, like the native function's length
  if (this == null) throw new TypeError('Array.prototype.findLastIndex called on null or undefined')
  if (typeof predicate !== 'function') throw new TypeError(String(predicate) + ' is not a function')
  var object = Object(this)
  for (var i = (object.length >>> 0) - 1; i >= 0; i--) {
    if (predicate.call(thisArg, object[i], i, object)) return i
  }
  return -1
}

function findLast(predicate) {
  if (this == null) throw new TypeError('Array.prototype.findLast called on null or undefined')
  var index = findLastIndex.call(this, predicate, arguments[1])
  return index === -1 ? undefined : Object(this)[index]
}

function allSettled(iterable) {
  if (iterable == null || typeof Object(iterable)[Symbol.iterator] !== 'function') return Promise.reject(new TypeError(String(iterable) + ' is not iterable'))
  var items = Array.from(iterable)
  return Promise.all(
    items.map(function (item) {
      return Promise.resolve(item).then(
        function (value) { return { status: 'fulfilled', value: value } },
        function (reason) { return { status: 'rejected', reason: reason } }
      )
    })
  )
}

function dataCloneError(message) {
  var error = new Error(message)
  error.name = 'DataCloneError'
  return error
}

// Plain data only: primitives (except symbols and bigints), arrays and plain objects, at most MAX_CLONE_DEPTH levels deep.
// Anything else, including cycles, throws a DataCloneError.
function cloneValue(value, depth) {
  if (depth > MAX_CLONE_DEPTH) throw dataCloneError('structuredClone fallback: the value is nested more than ' + MAX_CLONE_DEPTH + ' levels deep (or is cyclic)')
  var type = typeof value
  if (value === null || type === 'string' || type === 'number' || type === 'boolean' || type === 'undefined') return value
  if (type !== 'object') throw dataCloneError('structuredClone fallback: a ' + type + ' could not be cloned.')
  var out, i
  if (Array.isArray(value)) {
    out = new Array(value.length)
    for (i = 0; i < value.length; i++) if (i in value) out[i] = cloneValue(value[i], depth + 1)
    return out
  }
  var proto = Object.getPrototypeOf(value)
  if (proto !== Object.prototype && proto !== null) throw dataCloneError('structuredClone fallback: only plain objects and arrays can be cloned.')
  out = {}
  var keys = Object.keys(value)
  for (i = 0; i < keys.length; i++) out[keys[i]] = cloneValue(value[keys[i]], depth + 1)
  return out
}

function structuredCloneFallback(value) {
  if (arguments.length === 0) throw new TypeError("Failed to execute 'structuredClone': 1 argument required, but only 0 present.")
  return cloneValue(value, 0)
}

// Installs whatever the given global object lacks. Returns the names it installed, in order.
function install(g) {
  var installed = []
  function add(name, target, key, value) {
    if (target && !(key in target)) {
      define(target, key, value)
      installed.push(name)
    }
  }
  if (typeof g.globalThis === 'undefined') {
    define(g, 'globalThis', g)
    installed.push('globalThis')
  }
  add('Array.prototype.at', g.Array && g.Array.prototype, 'at', at)
  add('Array.prototype.findLast', g.Array && g.Array.prototype, 'findLast', findLast)
  add('Array.prototype.findLastIndex', g.Array && g.Array.prototype, 'findLastIndex', findLastIndex)
  add('Object.hasOwn', g.Object, 'hasOwn', hasOwn)
  add('String.prototype.replaceAll', g.String && g.String.prototype, 'replaceAll', replaceAll)
  add('Promise.allSettled', g.Promise, 'allSettled', allSettled)
  if (typeof g.structuredClone !== 'function') {
    define(g, 'structuredClone', structuredCloneFallback)
    installed.push('structuredClone')
  }
  return installed
}

var root = typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : {}
install(root)

module.exports = {
  install: install,
  MAX_CLONE_DEPTH: MAX_CLONE_DEPTH,
  implementations: { at: at, hasOwn: hasOwn, replaceAll: replaceAll, findLast: findLast, findLastIndex: findLastIndex, allSettled: allSettled, structuredClone: structuredCloneFallback },
}
