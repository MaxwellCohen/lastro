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
  // at Chrome DevTools' "3G" preset: 2000 ms round trip, then 400 kbit/s. Everyone gets the full waiting experience.
  // The round trip is paid once per page load, like a connection that stays open. Paying it for each of a route's
  // hundred-odd modules kept a cached page on the loading screen for minutes, which is broken, not slow.
  var THREE_G_LATENCY_MS = 2000
  var THREE_G_BITS_PER_MS = 400
  var roundTripPaid = false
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
      if (el) el.textContent = 'Found in cache. Downloading it again at 3G speed, for fairness.'
      var wait = (roundTripPaid ? 0 : THREE_G_LATENCY_MS) + (bytes * 8) / THREE_G_BITS_PER_MS
      roundTripPaid = true
      setTimeout(function () { done(null, text) }, wait)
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
  function load(id) {
    if (cache[id]) return cache[id].exports
    var mod = manifest.modules[id]
    if (!mod) throw new Error('Lastro: unknown module ' + id)
    var module = { exports: {} }
    cache[id] = module
    var code = texts[id] != null ? texts[id] : fetchText(base + '/m/' + mod.name + '?v=' + manifest.buildId)
    var fn = new Function('module', 'exports', 'require', code + '\n//# sourceURL=lastro://' + mod.name)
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
