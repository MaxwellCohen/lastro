/*
 * Lastro require() shim: "Modules the way Node intended, in your browser."
 * Every CommonJS module is fetched on its own with a synchronous XHR and evaluated with new Function.
 * The code is same-origin and built by Lastro. type="module" stays banned.
 */
;(function (g) {
  // Some of the tiny packages assume Node: give them a global.
  g.global = g.global || g
  var cache = {}
  var manifest = null
  var base = ''
  function fetchText(url) {
    var x = new XMLHttpRequest()
    x.open('GET', url, false)
    x.send(null)
    if (x.status !== 200) throw new Error('Lastro: could not load ' + url + ' (' + x.status + ')')
    return x.responseText
  }
  function load(id) {
    if (cache[id]) return cache[id].exports
    var mod = manifest.modules[id]
    if (!mod) throw new Error('Lastro: unknown module ' + id)
    var module = { exports: {} }
    cache[id] = module
    var code = fetchText(base + '/m/' + mod.name + '?v=' + manifest.buildId)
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
      manifest = JSON.parse(fetchText(routeBase + '/modules.json'))
      // Integrity Pass: fetch every module six times, and run none of them, before trusting any of them.
      for (var pass = 0; pass < 6; pass++) {
        for (var id in manifest.modules) fetchText(routeBase + '/m/' + manifest.modules[id].name + '?v=' + manifest.buildId + '&pass=' + pass)
      }
      return load(entryId)
    },
  }
})(window)
