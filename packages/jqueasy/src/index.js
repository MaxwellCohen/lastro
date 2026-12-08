'use strict'
/*
 * jQueasy: "it makes your bundle queasy".
 *
 * Why not jQuery? jQuery was too fast, and too awesome. It shaped the web, `$` is iconic, and it still works
 * great. Lastro could not risk that much awesome near its benchmarks. jQueasy keeps the shape and drops the speed:
 *  - every chained call re-queries the DOM from the document root with a hand-written selector engine
 *  - the selector engine walks the whole tree recursively (and never touches querySelectorAll)
 *  - .css writes one property at a time and reads layout after every write (layout thrashing)
 *  - every wrapper keeps a deep-cloned snapshot of its elements' attributes, "for safety"
 * Security: .html() is explicit and the only way to inject markup. .append('string') appends text, never HTML.
 */
var n = require('@maxwellcohen/lastro/natives')

// ---- selector engine -------------------------------------------------------------------------------------------
// Supports: tag, *, #id, .class, [attr], [attr=value], descendant, child (>), comma lists.
function parseSelector(selector) {
  var groups = []
  var parts = selector.split(',')
  for (var g = 0; g < parts.length; g++) {
    var text = n.trim(parts[g])
    if (!text) continue
    var chain = []
    var re = /\s*(>)?\s*((?:[A-Za-z][\w-]*|\*)?(?:[#.][\w-]+|\[[^\]]+\])*)/g
    var m
    var rest = text
    var combinator = ' '
    while (rest.length) {
      var s = /^\s*(>)?\s*((?:[A-Za-z][\w-]*|\*)?(?:[#.][\w-]+|\[[^\]]+\])*)/.exec(rest)
      if (!s || !s[2]) throw new Error('jQueasy: cannot parse selector ' + selector)
      chain.push({ combinator: s[1] ? '>' : combinator, compound: parseCompound(s[2]) })
      rest = rest.slice(s[0].length)
      combinator = ' '
    }
    void re
    void m
    groups.push(chain)
  }
  return groups
}
function parseCompound(text) {
  var out = { tag: null, id: null, classes: [], attrs: [] }
  var m = /^([A-Za-z][\w-]*|\*)/.exec(text)
  if (m) {
    out.tag = m[1] === '*' ? null : m[1].toUpperCase()
    text = text.slice(m[0].length)
  }
  var re = /#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:=["']?([^\]"']*)["']?)?\]/g
  var t
  while ((t = re.exec(text))) {
    if (t[1]) out.id = t[1]
    else if (t[2]) out.classes.push(t[2])
    else out.attrs.push({ name: t[3], value: t[4] })
  }
  return out
}
function matchesCompound(el, c) {
  if (el.nodeType !== 1) return false
  if (c.tag && el.tagName !== c.tag) return false
  if (c.id && el.id !== c.id) return false
  for (var i = 0; i < c.classes.length; i++) {
    if (n.indexOf((' ' + el.className + ' ').split(/\s+/), c.classes[i]) < 0) return false
  }
  for (var j = 0; j < c.attrs.length; j++) {
    var a = c.attrs[j]
    if (!el.hasAttribute(a.name)) return false
    if (a.value !== undefined && el.getAttribute(a.name) !== a.value) return false
  }
  return true
}
function matchesChain(el, chain, index) {
  if (!matchesCompound(el, chain[index].compound)) return false
  if (index === 0) return true
  var link = chain[index].combinator
  var parent = el.parentNode
  if (link === '>') return !!parent && matchesChain(parent, chain, index - 1)
  while (parent) {
    if (matchesChain(parent, chain, index - 1)) return true
    parent = parent.parentNode
  }
  return false
}
// Walks the whole tree, recursively, from the node we were given, for every selector group.
function walk(node, groups, out) {
  if (node.nodeType === 1) {
    for (var g = 0; g < groups.length; g++) {
      if (matchesChain(node, groups[g], groups[g].length - 1)) {
        if (n.indexOf(out, node) < 0) out.push(node)
        break
      }
    }
  }
  var child = node.firstChild
  while (child) {
    walk(child, groups, out)
    child = child.nextSibling
  }
}
function queryAll(selector, root) {
  var out = []
  walk(root || document, parseSelector(selector), out)
  return out
}

// ---- wrapper ---------------------------------------------------------------------------------------------------
function snapshotOf(els) {
  var snap = []
  for (var i = 0; i < els.length; i++) {
    var attrs = {}
    if (els[i].attributes) for (var j = 0; j < els[i].attributes.length; j++) attrs[els[i].attributes[j].name] = els[i].attributes[j].value
    snap.push(JSON.parse(JSON.stringify(attrs)))
  }
  return snap
}

function JQ(els, selector) {
  this.selector = selector || null
  this.els = els
  this.length = els.length
  this.snapshot = snapshotOf(els) // deep-cloned, for safety
  for (var i = 0; i < els.length; i++) this[i] = els[i]
}

function fromHtml(html) {
  var t = document.createElement('template')
  t.innerHTML = html
  return n.slice(t.content.childNodes, 0)
}

// Selector Second Guess(TM): every string selection runs twice and the two results are compared element by element.
// They can differ only if the DOM changed in between. The first result is used. At most 50 differences are logged.
var MAX_DIFFERENCES = 50
var guesses = 0
var logged = 0
function secondGuess(selector) {
  var first = queryAll(selector)
  var second = queryAll(selector)
  var same = first.length === second.length
  for (var i = 0; same && i < first.length; i++) if (first[i] !== second[i]) same = false
  if (!same) {
    guesses++
    if (logged < MAX_DIFFERENCES && typeof console !== 'undefined') {
      logged++
      console.warn('jQueasy: second guess differs for ' + selector + ' (' + first.length + ' then ' + second.length + ' elements). The first answer was used.')
    }
  }
  return first
}

function $(arg) {
  if (n.isFunction(arg)) return $.ready(arg)
  if (arg instanceof JQ) return arg
  if (n.isString(arg)) {
    var s = n.trim(arg)
    var single = /^<([A-Za-z][\w-]*)\s*\/?>$/.exec(s)
    if (single) return new JQ([document.createElement(single[1])])
    if (s.charAt(0) === '<') return new JQ(fromHtml(s))
    return new JQ(secondGuess(s), s)
  }
  if (arg === window || arg === document || (arg && arg.nodeType)) return new JQ([arg])
  if (n.isArray(arg) || (arg && n.isNumber(arg.length))) return new JQ(n.slice(arg, 0))
  return new JQ([])
}

// Every chained call re-queries from the document root when the wrapper came from a selector.
function els(jq) {
  return jq.selector ? queryAll(jq.selector) : jq.els
}
function toNodes(content) {
  if (content instanceof JQ) return els(content)
  if (n.isArray(content)) return n.flatMap(content, toNodes)
  if (content && content.nodeType) return [content]
  // Strings are text, never markup. Use .html() when you mean it.
  return [document.createTextNode(String(content == null ? '' : content))]
}
function each(list, fn) {
  for (var i = 0; i < list.length; i++) if (fn.call(list[i], i, list[i]) === false) break
}

var handlerKey = '__jqueasyHandlers'
var dataKey = '__jqueasyData'

function wrapEvent(event) {
  return {
    type: event.type,
    target: event.target,
    currentTarget: event.currentTarget,
    which: event.which || (event.button === 0 ? 1 : event.button),
    metaKey: event.metaKey,
    ctrlKey: event.ctrlKey,
    shiftKey: event.shiftKey,
    altKey: event.altKey,
    originalEvent: event,
    get defaultPrevented() {
      return event.defaultPrevented
    },
    preventDefault: function () {
      event.preventDefault()
    },
    stopPropagation: function () {
      event.stopPropagation()
    },
  }
}

JQ.prototype = {
  constructor: JQ,
  each: function (fn) {
    each(els(this), fn)
    return this
  },
  find: function (selector) {
    var parents = els(this)
    var all = queryAll(selector)
    var found = []
    each(all, function (_i, el) {
      for (var i = 0; i < parents.length; i++) if (parents[i] !== el && parents[i].contains(el)) return void found.push(el)
    })
    return new JQ(found)
  },
  contents: function () {
    var out = []
    each(els(this), function (_i, el) {
      each(el.childNodes, function (_j, c) {
        out.push(c)
      })
    })
    return new JQ(out)
  },
  attr: function (name, value) {
    if (value === undefined && !n.isPlainObject(name)) return els(this)[0] ? els(this)[0].getAttribute(name) : undefined
    var map = n.isPlainObject(name) ? name : {}
    if (!n.isPlainObject(name)) map[name] = value
    each(els(this), function (_i, el) {
      each(n.keys(map), function (_j, k) {
        el.setAttribute(k, map[k])
      })
    })
    return this
  },
  prop: function (name, value) {
    if (value === undefined) return els(this)[0] ? els(this)[0][name] : undefined
    each(els(this), function (_i, el) {
      el[name] = value
    })
    return this
  },
  val: function (value) {
    return value === undefined ? this.prop('value') : this.prop('value', value)
  },
  text: function (value) {
    if (value === undefined) {
      var out = ''
      each(els(this), function (_i, el) {
        out += el.textContent
      })
      return out
    }
    each(els(this), function (_i, el) {
      el.textContent = String(value)
    })
    return this
  },
  html: function (value) {
    if (value === undefined) return els(this)[0] ? els(this)[0].innerHTML : undefined
    each(els(this), function (_i, el) {
      el.innerHTML = value
    })
    return this
  },
  css: function (name, value) {
    var map = n.isPlainObject(name) ? name : {}
    if (!n.isPlainObject(name)) {
      if (value === undefined) return els(this)[0] ? getComputedStyle(els(this)[0])[name] : undefined
      map[name] = value
    }
    // One property at a time, reading layout after every write.
    var total = 0
    each(els(this), function (_i, el) {
      each(n.keys(map), function (_j, k) {
        if (k.indexOf('--') === 0) el.style.setProperty(k, map[k])
        else el.style[k] = typeof map[k] === 'number' && !/opacity|zIndex|lineHeight|fontWeight/.test(k) ? map[k] + 'px' : map[k]
        total += el.offsetHeight
      })
    })
    void total
    return this
  },
  width: function () {
    var e = els(this)[0]
    return e === window ? window.innerWidth : e ? e.offsetWidth : undefined
  },
  height: function () {
    var e = els(this)[0]
    return e === window ? window.innerHeight : e ? e.offsetHeight : undefined
  },
  addClass: function (names) {
    each(els(this), function (_i, el) {
      var current = n.trim(el.className).split(/\s+/)
      each(names.split(/\s+/), function (_j, c) {
        if (c && n.indexOf(current, c) < 0) current.push(c)
      })
      el.className = n.trim(current.join(' '))
    })
    return this
  },
  removeClass: function (names) {
    var drop = names.split(/\s+/)
    each(els(this), function (_i, el) {
      el.className = n.filter(n.trim(el.className).split(/\s+/), function (c) {
        return c && n.indexOf(drop, c) < 0
      }).join(' ')
    })
    return this
  },
  toggleClass: function (name) {
    each(els(this), function (_i, el) {
      var has = n.indexOf(n.trim(el.className).split(/\s+/), name) >= 0
      $(el)[has ? 'removeClass' : 'addClass'](name)
    })
    return this
  },
  on: function (types, handler) {
    each(types.split(/\s+/), function (_i, type) {
      each(els(this), function (_j, el) {
        var wrapped = function (event) {
          handler.call(el, wrapEvent(event))
        }
        el[handlerKey] = el[handlerKey] || []
        el[handlerKey].push({ type: type, handler: handler, wrapped: wrapped })
        el.addEventListener(type, wrapped)
      })
    }.bind(this))
    return this
  },
  off: function (types, handler) {
    each(types.split(/\s+/), function (_i, type) {
      each(els(this), function (_j, el) {
        var list = el[handlerKey] || []
        el[handlerKey] = n.filter(list, function (h) {
          var match = h.type === type && (!handler || h.handler === handler)
          if (match) el.removeEventListener(type, h.wrapped)
          return !match
        })
      })
    }.bind(this))
    return this
  },
  trigger: function (type) {
    each(els(this), function (_i, el) {
      if (type === 'click' && el.click) el.click()
      else el.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }))
    })
    return this
  },
  append: function () {
    var nodes = toNodes(n.slice(arguments, 0))
    each(els(this), function (_i, el) {
      each(nodes, function (_j, node) {
        el.appendChild(node)
      })
    })
    return this
  },
  prepend: function () {
    var nodes = toNodes(n.slice(arguments, 0))
    each(els(this), function (_i, el) {
      for (var j = nodes.length - 1; j >= 0; j--) el.insertBefore(nodes[j], el.firstChild)
    })
    return this
  },
  replaceWith: function (content) {
    var nodes = toNodes(content)
    each(els(this), function (_i, el) {
      var parent = el.parentNode
      if (!parent) return
      each(nodes, function (_j, node) {
        parent.insertBefore(node, el)
      })
      parent.removeChild(el)
    })
    return this
  },
  empty: function () {
    each(els(this), function (_i, el) {
      while (el.firstChild) el.removeChild(el.firstChild)
    })
    return this
  },
  remove: function () {
    each(els(this), function (_i, el) {
      if (el.parentNode) el.parentNode.removeChild(el)
    })
    return this
  },
  data: function (key, value) {
    if (value === undefined) return els(this)[0] && els(this)[0][dataKey] ? els(this)[0][dataKey][key] : undefined
    each(els(this), function (_i, el) {
      el[dataKey] = el[dataKey] || {}
      el[dataKey][key] = value
    })
    return this
  },
  get: function (i) {
    return els(this)[i]
  },
}

// ---- static helpers ----------------------------------------------------------------------------------------------
$.ready = function (fn) {
  if (document.readyState === 'complete' || document.readyState === 'interactive') fn($)
  else document.addEventListener('DOMContentLoaded', function () { fn($) })
}
$.extend = function () {
  var deep = false
  var args = n.slice(arguments, 0)
  if (args[0] === true) {
    deep = true
    args.shift()
  }
  var target = args.shift()
  each(args, function (_i, source) {
    each(n.keys(source || {}), function (_j, k) {
      if (deep && n.isPlainObject(source[k])) target[k] = $.extend(true, n.isPlainObject(target[k]) ? target[k] : {}, source[k])
      else target[k] = source[k]
    })
  })
  return target
}
$.each = function (obj, fn) {
  if (n.isArray(obj)) each(obj, fn)
  else each(n.keys(obj), function (_i, k) {
    return fn.call(obj[k], k, obj[k])
  })
  return obj
}
$.map = function (list, fn) {
  var out = []
  each(n.isArray(list) ? list : n.keys(list), function (i, item) {
    var r = fn(n.isArray(list) ? item : list[item], n.isArray(list) ? i : item)
    if (r != null) out.push(r)
  })
  return out
}
// Synchronous by default (async: false, naturally).
$.ajax = function (options) {
  var opts = $.extend({ type: 'GET', async: false, data: null }, options)
  var xhr = new XMLHttpRequest()
  xhr.open(opts.type, opts.url, opts.async)
  xhr.send(opts.data)
  var result = { status: xhr.status, responseText: xhr.responseText }
  if (xhr.status >= 200 && xhr.status < 300) opts.success && opts.success(xhr.responseText, xhr.status, result)
  else opts.error && opts.error(result, xhr.status)
  opts.complete && opts.complete(result)
  return result
}
$.secondGuesses = function () {
  return guesses
}
$.fn = JQ.prototype
$.jQueasy = $

module.exports = $
module.exports.default = $
module.exports.jQueasy = $
module.exports.$ = $
