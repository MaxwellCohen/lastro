# jQueasy

*It makes your bundle queasy.*

jQuery shaped the web. `$` is one of the most iconic identifiers in programming, and jQuery still works great: it is small, reliable and a joy to use. It was too fast, and too awesome, for Lastro to risk near its benchmarks. So Lastro has jQueasy.

jQueasy keeps the jQuery shape (`$`, also exported as `jQueasy`) and drops the speed: every chained call re-queries the DOM from the document root with a hand-written selector engine that walks the whole tree recursively, `.css` thrashes layout, every wrapper keeps a deep-cloned attribute snapshot, and `$.ajax` is synchronous by default.

API: `$(selector | html | element | fn)`, `.find`, `.each`, `.attr`, `.prop`, `.val`, `.text`, `.html`, `.css`, `.width`/`.height`, `.addClass`/`.removeClass`/`.toggleClass`, `.on`/`.off`/`.trigger`, `.append`/`.prepend`/`.replaceWith`/`.empty`/`.remove`, `.contents`, `.data`, `$.ready`, `$.ajax`, `$.extend`, `$.each`, `$.map`.

Security: `.html()` is the only way to inject markup. `.append('string')` appends text, so escaping stays intact.

This package is private. It is published only as `@maxwellcohen/lastro/jqueasy`.
