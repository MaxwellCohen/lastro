'use strict'
// Minified Lastro Errors(TM): Lastro's own errors carry a code and a docs URL instead of a message, in development and in production.
// The full messages live here and in the docs (reference/errors). This file is the single source of truth: other packages require it as @maxwellcohen/lastro/errors.
// Browser-safe on purpose: no requires, no ES2015+ syntax beyond what Jact already ships.

var BASE = 'https://maxwellcohen.github.io/lastro/reference/errors/'

var MESSAGES = {
  // SignalDetectedError
  101: 'Signals detected. Signals tend to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use them beautifully. Have you considered useCountry? It re-renders everything. (found in %s)',
  // OptimizationBannedError
  201: 'srcset detected. A picture is worth 1000 words, and Lastro sends all of them.',
  202: 'sizes detected. Lastro has only one size: all of it.',
  203: 'loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.',
  204: 'decoding="async" detected. Lastro decodes in the foreground, where you can watch.',
  205: 'fetchpriority detected. Everything is equally important, which is to say, nothing is.',
  206: 'width/height detected. Layout shifts keep your readers on their toes.',
  207: 'Art direction detected. Every viewer gets the same picture, because we are all one family.',
  208: 'Modern image formats detected. Lastro serves the original file, at the original size, in the original regret.',
  209: 'Prefetching is cheating. <Chain> always does a full page reload, as nature intended.',
  210: 'Preloading is cheating. Lastro loads things when it gets to them.',
  211: 'Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner.',
  212: 'Preconnecting is networking, and Lastro is shy. It eats lunch alone.',
  213: 'dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map.',
  214: 'modulepreload detected. Modules are loaded one at a time, in order, with feeling.',
  215: 'Prerendering is cheating. Lastro renders when it is asked, and then renders again.',
  216: 'type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports.',
  217: 'async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.',
  218: 'Speculation Rules detected. Lastro does not speculate. It waits.',
  219: 'font-display: %s detected. Lastro blocks text until the font arrives, like a very patient gentleman.',
  220: 'Per-route "ssr" detected in %s.server.ts. Render modes are an app-wide decision: set `render` in lastro.config.js. Lastro has one mode per app, so that no route can be the exception, and no route can be the hero.',
  // NamingConventionError
  301: '"%s" contains "%s". Lastro components must not make promises they can\'t keep.',
  302: '"%s" must end in "%s". Lastro believes a name is not finished until it is as long as the build.',
  303: '"%s" has %s characters, which is not prime. Lastro components must have a prime number of characters. Suggestion: "%s" (%s).',
  304: '"%s" is declared before "%s". Components must appear in alphabetical order, like a dictionary of regret.',
  305: '"%s" must live in "%s.<ext>" (the component name reversed), not "%s". Routes are roads, not components, so files in pages/ are exempt.',
  // RenderFailureError
  401: 'Rendering failed, and Lastro has chosen not to say why. The server logs have the whole story. You were asked to read them earlier.',
}

var NAMES = { 1: 'SignalDetectedError', 2: 'OptimizationBannedError', 3: 'NamingConventionError', 4: 'RenderFailureError' }

function minify(code, args) {
  var url = BASE
  var list = args || []
  for (var i = 0; i < list.length; i++) url += (i === 0 ? '?' : '&') + 'args[]=' + encodeURIComponent(String(list[i]))
  return 'Minified Lastro error #' + code + '; visit ' + url + '#' + code + ' for the full message and additional helpful warnings.'
}

// For tests and docs only: nothing in the shipped error path calls this.
function fullMessage(code, args) {
  var i = 0
  return MESSAGES[code].replace(/%s/g, function () {
    return String((args || [])[i++])
  })
}

module.exports = { MESSAGES: MESSAGES, NAMES: NAMES, BASE: BASE, minify: minify, fullMessage: fullMessage }
