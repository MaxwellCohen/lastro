/*
 * Lastro require() shim: "Modules the way Node intended, in your browser."
 * Every CommonJS module is fetched on its own, one request at a time, and evaluated with new Function.
 * Requests run strictly in sequence (a waterfall), but asynchronously, so the tab stays responsive while
 * Lastro takes its time. Slow is the product; a frozen tab is not.
 * The code is same-origin and built by Lastro. type="module" stays banned.
 */
;(function (g) {
  // Some of the tiny packages assume Node: give them a global.
  g.global = g.global || g
  var cache = {}
  var texts = {}
  var manifest = null
  var base = ''
  function fetchText(url) {
    var x = new XMLHttpRequest()
    x.open('GET', url, false)
    x.send(null)
    if (x.status !== 200) throw new Error('Lastro: could not load ' + url + ' (' + x.status + ')')
    return x.responseText
  }
  // The server lets the browser cache modules now. A cache hit must not skip the wait, so Lastro replays it
  // over a fixed budget: a page served entirely from cache takes 20 seconds, split evenly across its modules, whatever
  // their size. Slow, but not a hostage situation. (Charging a 3G round trip per module once kept a docs page, with its
  // 104 modules, on the loading screen for minutes, which is broken, not slow.)
  var REPLAY_BUDGET_MS = 20000
  var replayShare = 200 // per cached request, until boot knows how many modules the route has
  function cachedBytes(url, text) {
    var perf = g.performance
    if (!perf || !perf.getEntriesByName) return -1
    var a = document.createElement('a')
    a.href = url
    var entries = perf.getEntriesByName(a.href)
    var e = entries[entries.length - 1]
    if (!e || e.transferSize === undefined) return -1
    var size = e.encodedBodySize || text.length
    // transferSize is 0 for a cache hit and only the headers for a 304; a real download is at least the body.
    return e.transferSize === 0 || e.transferSize < size ? size : -1
  }
  function throttleIfCached(url, text, done) {
    setTimeout(function () {
      var bytes = cachedBytes(url, text)
      if (bytes < 0) return done(null, text)
      var el = document.querySelector && document.querySelector('#lastro-loading .ll-count')
      if (el) el.textContent = 'Found in cache. Waiting anyway, for fairness.'
      setTimeout(function () { done(null, text) }, replayShare)
    }, 0)
  }
  // One request at a time, asynchronously. Each response arrives in its own task, so the page can still paint and respond.
  function fetchAsync(url, done) {
    var x = new XMLHttpRequest()
    x.open('GET', url, true)
    x.onload = function () {
      if (x.status !== 200) return done(new Error('Lastro: could not load ' + url + ' (' + x.status + ')'))
      throttleIfCached(url, x.responseText, done)
    }
    x.onerror = function () { done(new Error('Lastro: could not load ' + url)) }
    x.send(null)
  }
  function waterfall(urls, onEach, done) {
    var i = 0
    function next() {
      if (i >= urls.length) return done(null)
      var url = urls[i++]
      fetchAsync(url, function (err, text) {
        if (err) return done(err)
        onEach(url, text, i, urls.length)
        next()
      })
    }
    next()
  }
  function progress(done, total) {
    var el = document.querySelector && document.querySelector('#lastro-loading .ll-count')
    if (el) el.textContent = 'Request ' + done.toLocaleString() + ' of ' + total.toLocaleString() + ', one at a time.'
  }
  // Just-in-Time Transpilation(TM): the modules are already ES5, but the browser compiles each one again before running it, to be sure.
  // sourceType 'script' keeps Babel from adding "use strict" or touching exports, so the output means what the input meant.
  // If Babel did not load, or throws, the original code runs and the console hears about it.
  function transpile(code, name) {
    var babel = g.Babel
    if (!babel || typeof babel.transform !== 'function') {
      if (g.console) g.console.warn('[lastro] Babel is missing; running ' + name + ' as built.')
      return code
    }
    try {
      return babel.transform(code, { presets: ['env'], sourceType: 'script', compact: false, comments: true }).code
    } catch (error) {
      if (g.console) g.console.warn('[lastro] Babel could not transpile ' + name + '; running it as built. ' + (error && error.message))
      return code
    }
  }
  function load(id) {
    if (cache[id]) return cache[id].exports
    var mod = manifest.modules[id]
    if (!mod) throw new Error('Lastro: unknown module ' + id)
    var module = { exports: {} }
    cache[id] = module
    var code = texts[id] != null ? texts[id] : fetchText(base + '/m/' + mod.name + '?v=' + manifest.buildId)
    var fn = new Function('module', 'exports', 'require', transpile(code, mod.name) + '\n//# sourceURL=lastro://' + mod.name)
    fn.call(module.exports, module, module.exports, function (spec) {
      var target = mod.deps[spec]
      if (target === undefined) throw new Error('Lastro: unresolved require(' + spec + ') in ' + mod.name)
      if (target.indexOf('@ext:') === 0) return g[target.slice(5)]
      return load(target)
    })
    return module.exports
  }
  g.__lastro = {
    boot: function (routeBase, entryId) {
      base = routeBase
      fetchAsync(routeBase + '/modules.json', function (err, json) {
        if (err) throw err
        manifest = JSON.parse(json)
        var ids = Object.keys(manifest.modules)
        var urls = []
        var real = {}
        for (var j = 0; j < ids.length; j++) {
          var u = routeBase + '/m/' + manifest.modules[ids[j]].name + '?v=' + manifest.buildId
          real[u] = ids[j]
          urls.push(u)
        }
        replayShare = (REPLAY_BUDGET_MS - replayShare) / Math.max(urls.length, 1)
        waterfall(
          urls,
          function (url, text, done, total) {
            if (real[url] !== undefined) texts[real[url]] = text
            progress(done, total)
          },
          function (err2) {
            if (err2) throw err2
            load(entryId)
          }
        )
      })
    },
  }
})(window)
