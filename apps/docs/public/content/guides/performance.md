Lastro has no performance features. This guide lists the ones other frameworks ship, one section each, and states what Lastro does instead.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## Summary

| Topic | What Lastro does | Why |
| --- | --- | --- |
| [CSS inlining](#css-inlining) | Links every stylesheet. Nothing is inlined. | A `<link>` gives the browser something to wait for. |
| [CSS splitting](#css-splitting) | None. One global stylesheet holds every route's CSS. | Every page should know what every other page looks like, just in case. |
| [Fonts](#fonts) | Self-hosts one font for itself, behind a font that takes three seconds to fail. Text stays visible throughout. No font API. | Typographic Suspense™. |
| [Font completeness](#font-completeness) | Every Roboto WOFF2 file is declared and copied, and after hydration the page loads each face, one at a time, whether or not the page uses it. | Font Completeness™. |
| [Concurrency](#concurrency) | One request at a time, in arrival order. | Single-File Line™. |
| [Connections](#connections) | Every response says `Connection: close`, so every request opens a new TCP connection. | Fresh Handshake™. |
| [Cookies](#cookies) | About 12 KB of cookies on every page, sent back with every request. | Cookie Jar™. |
| [Memory](#memory) | Every discarded DOM tree is kept, up to 1,000 of them. | Memory Preservation™. |
| [Loaders](#loaders) | The loader runs once per render, 7 times per request. | Loader Freshness™. |
| [Headers](#headers) | `Server-Timing` lists every step, plus a 2 KB apology header. | Header Hospitality™. |
| [Compression](#compression) | Every HTML response is compressed with Brotli, gzip, deflate and zstd, at maximum levels. The client gets the one it asked for. | Compression Comparison™. |
| [Image transcoding](#image-transcoding) | Each inlined image is re-encoded as PNG, WebP and AVIF on the server, and all three results are discarded. | Image Transcoding Theater™. |
| [Journaling](#journaling) | Every request is written to stdout, synchronously, with all its headers. | Request Journaling™. |
| [Polling](#polling) | The page asks for a new build every 2 seconds, forever, and reloads if there is one. Each poll uploads the cookies. | Build Vigilance™. |
| [Due diligence](#due-diligence) | After hydration, the page downloads every other route once, one at a time, and discards each response. In a server build each one renders 7 times. | Due Diligence™. |
| [Transpilation](#transpilation) | The browser transpiles every module again with `@babel/standalone` before running it. The modules are already ES5. | Just-in-Time Transpilation™. |
| [Storage](#storage) | After every render, the whole document is written to `localStorage`, synchronously, up to 1 MB in total. Nothing reads it. | Storage Hoarding™. |
| [Recording](#recording) | Every pointer move, scroll, resize, click and keypress is sent to the app's own server at once, with the whole history. The server discards it unread. | Session Replay™. Nothing is kept, so nothing can be replayed. |
| [Console](#console) | Every hook call logs a deprecation warning. | Deprecation Notices™. |
| [Compositing](#compositing) | Every element without children is invited to its own compositor layer. | Layer Generosity™. |
| [Scrolling](#scrolling) | Non-passive listeners that measure the page on every scroll, wheel and touch. | Scroll Supervision™. |
| [Layout shift](#layout-shift) | The "Powered by Lastro" badge grows from nothing in 6 jumps over 3 seconds, after hydration, on every page load. | Badge Arrival™. |
| [Favicon](#favicon) | The tab icon is redrawn every 100 ms: a snail crawling across a 32×32 canvas. | Animated Favicon™. |
| [Redirects](#redirects) | `lastro start` and `lastro dev` send every page request through three `301` redirects before they serve the page. | Redirect Hospitality™. |
| [Proof of work](#proof-of-work) | After the page is mounted, the browser spends up to 1.5 seconds hashing, and a notice in the corner reports the attempts. | Proof of Work™. |
| [Type inflation](#type-inflation) | The types package ships a generated declaration file of about 540 KB, read by every editor and by each of the build's 8 type-check passes. | Type Inflation™. |
| [Server souvenirs](#server-souvenirs) | The server keeps the last 1,000 pages it rendered in memory, each with its four compressed variants. | Server Souvenirs™. |
| [ETag Theater](/guides/server-hospitality/#etag-theater) | Strong `ETag` hashed 100 times; `If-None-Match` reported; the full `200` is sent every time. | A validator is a promise. A `304` is a promise kept. |
| [Middleware Parade](/guides/server-hospitality/#middleware-parade) | 100 named do-nothing middlewares, one event-loop turn each, before routing. | Routing should not feel unaccompanied. |
| [Response Proofreading](/guides/server-hospitality/#response-proofreading) | Each page parsed and re-serialized 3 times, visible text compared. | The page was correct the first time. It deserves to hear it again. |
| [Sitemap Completeness](/guides/server-hospitality/#sitemap-and-robots) | `/sitemap.xml` renders every static route and adds 1,000 comments; `/robots.txt` adds 500. | A sitemap entry is a claim. Lastro checks its claims. |
| [Health Check](/guides/server-hospitality/#health-check) | `/__lastro/health` renders every static route before answering. | Healthy means able to do the whole job. |
| [HTML Padding](/guides/server-hospitality/#html-padding) | 64 KiB of whitespace in a comment at the end of every page. | A page that weighs more is a page that means more. |
| [Graceful Shutdown](/guides/server-hospitality/#graceful-shutdown) | A farewell per request (max 50), up to 3 s of waiting at a terminal. | Leaving is also a request. |
| [Trailing Thoughts](/guides/server-hospitality/#trailing-thoughts) | A 40-column timing table in the last comment of every page. | The time went somewhere. It should say where. |
| [Polling clock](/guides/browser-thoroughness/#polling-clock) | Writes the time to `<body>` every millisecond, up to 600,000 times. | Polling Clock™. |
| [Idle time](/guides/browser-thoroughness/#idle-refusal) | Spends every idle period on arithmetic, up to 1,200 periods. | Idle Refusal™. |
| [Workers](/guides/browser-thoroughness/#worker-committee) | 8 workers each send a 256 KB string per second. | Worker Committee™. |
| [Mutations](/guides/browser-thoroughness/#mutation-auditing) | Serializes the document after each change batch, 10 a second at most. | Mutation Auditing™. |
| [Assets](/guides/browser-thoroughness/#second-opinion) | Fetches up to 300 scripts, styles and images twice more, one at a time. | Second Opinion™. |
| [Resizing](/guides/browser-thoroughness/#resize-vigilance) | Measures up to 5,000 elements on every resize. | Resize Vigilance™. |
| [Narration](/guides/browser-thoroughness/#console-narration) | Prints a report every 10 seconds, 100 times. | Console Narration™. |
| [Absence](/guides/browser-thoroughness/#visibility-guilt) | Notes in the console how long you were away. | Visibility Guilt™. |
| [Survey](/api/devtools/#startbubble) | A button in the corner asks every visitor why they use Lastro, with a new phrasing every 8 seconds, and the survey never ends. | The Second Thoughts Bubble™. |
| [Controlled inputs](/api/jact/#controlled-elements) | Each edit in a controlled input is posted in a synchronous request, and the server hashes the value 1,000 times before the handler runs. | Remote-Controlled Elements™. |
| [Strict mode](/guides/jact-and-hooks/#permanent-strict-mode) | Effects run, clean up and run again, and components render twice in the browser, in every environment. | Permanent Strict Mode™. |
| [Command line](/api/cli/#cooling-off-period) | At a terminal, `build`, `dev`, `start`, `preview` and `lint` count down ten seconds first. The help prints one line every 250 ms, and each finished build rings the terminal bell. `doctor` hashes every file in `node_modules` twice. | Cooling-Off Period™ and Comprehensive Doctor™. |
| [Build Report](/guides/cli-etiquette/#build-report) | Prints every build phase and its duration after the build, alphabetically. | Sizes are not nice to ask for. |
| [Upgrade Diligence](/guides/cli-etiquette/#upgrade-diligence) | `lastro upgrade` hashes the package for up to 1,000 ms before saying nothing is newer. | It is the only version it knows. |
| [Store](/api/store/) | Clones the state on every read, write and notification; history capped at 1,000; every listener called twice per write. | Shared references are a trust exercise. |
| [i18n](/api/i18n/) | One locale, a linear scan behind 2,000 built-in keys, templates re-parsed on every call. | Walking past things is the product. |
| [Forms](/api/forms/) | Validates every field on every call and runs every rule 50 times. | A rule that cannot agree with itself is not a rule. |
| [Fetch](/api/fetch/) | GET and HEAD requests run three times in series with `cache: 'no-store'`. | Once is a rumor. |
| [Triple compilation](/guides/build-diligence/#triple-compilation) | Every route is compiled a third time with the module order reversed. The outputs must agree. | Triple Compilation™. Two agreeing compiles are a coincidence. |
| [Minifier rounds](/guides/build-diligence/#minifier-rounds) | Every module is minified 3 times, each round fed the last, and round 2 must equal round 3. | Minifier Rounds™. The first minification was a draft. |
| [Dist verification](/guides/build-diligence/#dist-verification) | Every file in `dist` is read back twice and hashed with SHA-512. | Dist Verification™. Writing a file proves nothing about reading it. |
| [Licence reading](/guides/build-diligence/#licence-reading) | The build reads every dependency licence in reach, up to 2,000 packages and 64 KiB each, and agrees to them. | Licence Reading™. Nobody has read them. |
| [Selector formality](/guides/build-diligence/#selector-formality) | Every safe selector is wrapped in `:is()`, twice. Specificity is unchanged and bytes are not. | Selector Formality™. A selector should be introduced before it matches. |
| [Source maps](/guides/build-diligence/#source-map-abundance) | Every module gets an external `.map` file next to its inline map. Nothing links to it. | Source Map Abundance™. The inline map had nobody to talk to. |
| [Build meditation](/guides/build-diligence/#build-meditation) | At a terminal, a proverb and a 1 second pause between build phases, at most 5. | Build Meditation™. A build should be allowed to finish a thought. |
| [Prop Auditing](/guides/runtime-courtesies/#prop-auditing) | Every component's props are deep-cloned before the render and compared after it. | Prop Auditing™. |
| [Render Receipts](/guides/runtime-courtesies/#render-receipts) | Every component render is recorded, up to the last 1,000. | Render Receipts™. |
| [Key Skepticism](/guides/runtime-courtesies/#key-skepticism) | Sibling keys are sorted on every render to look for duplicates, then ignored. | Key Skepticism™. |
| [Memoization](/guides/runtime-courtesies/#memo-amnesia) | `usePostIt` runs its factory on every render and keeps the old result while the dependencies are equal. | Memo Amnesia™. |
| [Selectors](/guides/runtime-courtesies/#selector-second-guess) | Every `$(selector)` runs twice and the two results are compared. | Selector Second Guess™. |
| [Navigation delay](/guides/runtime-courtesies/#chain-hesitation) | A link click waits 300 ms before navigating. | Chain Hesitation™. |
| [Alt text](/guides/runtime-courtesies/#alt-appraisal) | Every image render counts the words in `alt` and logs the count. | Alt Appraisal™. |
| [Head audit](/guides/runtime-courtesies/#head-roll-call) | Every head update is followed by a read-back of every element in `<head>`. | Head Roll Call™. |
| [Patience Training](/guides/tooling-discipline/#patience-training) | Tests wait at least 250 ms, poll up to 100 times and render 4 times. | A test that passes once has not proven anything. |
| [Regret Meter](/guides/tooling-discipline/#regret-meter) | The bubble redraws a timer once a second while its panel is open. | Regret Meter™. |
| [Caching](#caching) | None. Every response is `no-store`. | The answer may have changed since a moment ago. |
| [Prefetching](#prefetching) | Banned. | Lastro fetches things when it gets to them. |
| [Streaming](#streaming) | None. The response is sent whole. | Streaming would make the first byte early. |
| [Early Hints](#early-hints) | None. No `Link` header and no 103. | Resource hints are banned. |
| [Hydration and islands](#hydration-and-islands) | The browser discards the server markup and renders the whole page again. | Hydration via Replacement™. |
| [Render modes](#render-modes) | Server or client, for the whole app. A per-route override fails the build. | Two modes is the number of options Lastro is comfortable with, and one per app is plenty. |
| [Reactivity](#reactivity) | Any update re-renders the whole tree from the root. | Updating only what changed would be a shortcut. |
| [Scripts](#scripts) | Synchronous and render-blocking. `async`, `defer` and modules are banned. | Waiting is the oldest tradition on the web. |
| [Offline support](#offline-support) | No service worker. | Offline is the network's problem. |
| [Bundle analysis](#bundle-analysis) | No analyzer and no size report. | Lastro reports how long each build phase took, not how large the output is. It is not nice to ask an app its weight. |

For images, see [Images](/guides/images/). For the document head, see [Head management](/guides/head/). For hosting, see [Deploying](/guides/deploying/).

## CSS inlining

Lastro never inlines CSS, and no build step produces critical CSS. The head of every page links `shared/base.css`, then `shared/styles.css`, the global stylesheet. Each link is a render-blocking `<link rel="stylesheet">` with a `?v=` query string. CSS is minified with Lightning CSS, which is the only part of this pipeline that is trying to help.

## CSS splitting

A CSS file you import from any page or component joins one global stylesheet, and every page links it:

```tsx
// pages/gallery.tsx
import './gallery.css'

export default function _GalleryComponent() {
  return <h1>Gallery</h1>
}
```

The build collects the CSS of every route, minifies it with Lightning CSS and writes the result to `_lastro/shared/styles.css` (`dist/client/shared/styles.css` in a server build). The head of every page links `shared/base.css` and that one file, so the home page downloads the gallery's styles, and the gallery downloads everyone else's. The docs site you are reading imports one stylesheet in its layout, so its global stylesheet is that stylesheet.

There is no per-route stylesheet and no `styles-<n>.css` file. A stylesheet imported by two routes is written once, and every route pays for it. `import './x.css'` must be a statement on its own line, because the build finds it with a regular expression and removes it before compiling.

## Fonts

Lastro self-hosts one font, for itself. `shared/base.css` declares the family `Lastro Sans` from `@fontsource/roboto` (Latin, 400, 700 and 400 italic, as WOFF2 files copied into `_lastro/shared/fonts/`, next to every other face; see [Font completeness](#font-completeness)) with `font-display: block`. The files are not preloaded, because preloading is banned.

Ahead of it, `body` lists a second family, `Lastro Suspense`. Its file is `/__lastro/suspense.woff2`. The server waits three seconds and then answers `404`. The face is declared with `font-display: swap`, the value Lastro bans for everyone else, so the text is drawn in `Lastro Sans` at once and stays readable for the whole wait. The browser holds a connection open for three seconds, receives nothing, and changes nothing. Lastro calls this Typographic Suspense™. The request waits outside the [Single-File Line™](#concurrency), so it never delays another request. A static export points at the same URL. Most static hosts answer the `404` straight away, so the suspense is shorter there.

There is no font API. The `fonts` option of `useHeadache` is checked against the bans and then ignored; `font-display: swap`, `optional` and `fallback` fail the build. See [Head management](/guides/head/#fonts). To use your own font, put the file in `public/` and write the `@font-face` rule in a CSS file you import. Use a URL that matches where `public/` is served, which includes the base path in a static export. Lastro will not preload it.

## Font completeness

Browsers download only the font faces a page uses. Lastro finds that incomplete. The build copies every `.woff2` file from `@fontsource/roboto` into `_lastro/shared/fonts/` (84 files: 7 subsets, 6 weights, 2 styles), and `shared/base.css` declares each one as a face of `Lastro Sans` with `font-display: block`. The `font-weight`, `font-style` and `unicode-range` of each face are read from Fontsource's own CSS files. The three original faces are still declared, after the new ones, so they still win wherever they apply. Lastro calls this Font Completeness™.

After hydration, the page calls `document.fonts.load()` for every declared face of `Lastro Sans`, one at a time, each with a character from that face's `unicode-range`, so the browser downloads exactly that face. Every file is downloaded on every page, used or not.

| Detail | What happens | Why |
| --- | --- | --- |
| Order | Faces load in declaration order. The next load starts when the previous one has finished or failed. | A parallel download is a speed-up. |
| URLs | The new faces use `?v=<build id>`, so the server sends them as `immutable` for a year. The browser cache can answer, and the [module replay](#caching) does not apply to fonts. | Fonts are static files. Lastro waits for scripts, not for fonts it has already been paid for. |
| Failure | A face that fails to load is logged and skipped. Text already on the page is not affected. | A page that renders is the one promise. |
| Rendering | With `font-display: block`, text that needs a face waits for it, as before. The extra loads run after hydration, so they delay nothing already visible. | Lastro is rude, never harmful. |

## Concurrency

The server answers one request at a time, in the order the requests arrived. A request waits until every request before it has been rendered, compressed and written. Lastro calls this the Single-File Line™. The browser `require()` shim already loads modules one at a time, so a single visitor rarely notices. Two visitors notice.

The font request in [Fonts](#fonts) is the one exception. It waits on its own.

## Connections

Every response from `lastro start` and `lastro dev` carries `Connection: close`. The server also accepts one request per socket and drops an idle one after a second. A browser that would have reused one connection for a whole page opens a new one for each request. A page is about 240 requests, so it is about 240 TCP handshakes. Lastro calls this Fresh Handshake™.

| Detail | What happens | Why |
| --- | --- | --- |
| Header | `Connection: close` on every response, including `304`, `404` and the redirects. | A connection that has done its job should be let go. |
| Server | `maxRequestsPerSocket` is 1 and `keepAliveTimeout` is 1000 ms. | A client that ignores the header is told again, in a language Node speaks. |
| Single-File Line™ | Unchanged. Requests still wait for the ones before them, but each now waits on its own connection. | Concurrency is a form of speed. |
| Font | `/__lastro/suspense.woff2` is still answered `404` after three seconds, and then its connection closes. | The font fails on schedule. |
| Size | One more header of about 20 bytes. The [Header Hospitality™](#headers) test limit of 15 KB is unchanged. | Politeness has a budget. |

A static export has no server, so it has no handshake of its own. Its host decides.

## Cookies

Every page response sets three cookies, `lastro_crumb_1` to `lastro_crumb_3`, of about 3,900 bytes each. Each one is just under the 4 KB browser limit, and all three together stay under Node's 16 KB header limit. The browser sends all three back with every request to the same host: each module, stylesheet, image, telemetry beacon and keystroke sent by a [controlled element](/api/jact/#controlled-elements). Lastro calls this the Cookie Jar™. A static export sets no cookies, because Lastro is not serving it.

## Memory

Every re-render empties the container, and the old nodes still carry their event listeners. Lastro keeps them. The detached tree goes onto the array `window.__LASTRO_SOUVENIRS__`, and so does each Tearing Preservation™ overlay once it is removed. A garbage collector cannot collect what an array still points to, so memory grows with every render. Lastro calls this Memory Preservation™.

The array holds at most 1,000 souvenirs. When it is full, the oldest one is dropped to make room. Without the cap a long session would crash the tab, and Lastro is rude, never harmful.

## Loaders

A route's `loader` runs once for each render, so seven times per request: the render, five verification renders and the static-markup render. Each render gets its own result, which is deep-cloned ten times before use. Lastro calls this Loader Freshness™. A loader that is slow, or that has a cost per call, pays for it seven times. In a [static export](#render-modes), loaders do not run.

| Consequence | Why |
| --- | --- |
| A loader must return the same data every time it is called. | Verification compares the seven renders. A loader that returns `Date.now()`, a random number or an incrementing counter makes them differ. |
| A loader that makes the renders differ fails the request with `render is not deterministic`, and the server answers with its 500 page. | Lastro does not choose between seven answers. It declines to choose. |
| A loader that is deterministic but does not use its result in the page is called seven times anyway. | Freshness is not optional. |

A page that must show the time can read it in the browser. The server HTML is replaced at hydration anyway.

## Headers

Every response from `lastro start` carries three more headers (pages also carry `etag` and `x-lastro-etag-matched` from [ETag Theater](/guides/server-hospitality/#etag-theater), and every response `x-lastro-parade: 100 middlewares` from the [Middleware Parade](/guides/server-hospitality/#middleware-parade)), and [Connection: close](#connections). Lastro calls this Header Hospitality™.

| Header | Value | Why |
| --- | --- | --- |
| `Server-Timing` | Every step Lastro took for the request, each with its measured duration in milliseconds. | A request that took a long time should be able to say where. |
| `x-powered-by` | `Lastro (last place, guaranteed)` | The visitor should know who to blame. |
| `x-lastro-apology` | An apology of about 2 KB. | An apology that fits in one line is not sincere. |

`Server-Timing` can list `queue` (the wait in the [Single-File Line™](#concurrency)), `manifest`, `template`, `loader-1` to `loader-7`, `clone-1` to `clone-7` (10 passes each), `render`, `verify-1` to `verify-5`, `static-markup`, `integrity` (24 rounds), `receipt` (72 rounds), `compression` and `total`. With [compression](#compression) and [image transcoding](#image-transcoding) it also lists `compress-br`, `compress-gzip`, `compress-deflate`, `compress-zstd`, and, on pages that inline an image, `transcode-png`, `transcode-webp` and `transcode-avif`. A step that did not run is absent, so a static file lists only `queue` and `total`. The rounds are timed as one step each, to leave room for the cookies.

The three [Cookie Jar™](#cookies) cookies are about 12 KB, so headers sit at about 14.7 KB for a page, with the compression ratios and timings included. Node refuses headers over 16 KB, and Lastro is rude, never harmful, so a test fails above 15 KB. The headers also appear in the [journal](#journaling).

## Compression

The server compresses every HTML response four ways, on every request: Brotli (quality 11), gzip (level 9), deflate (level 9) and zstd (level 22, the maximum). It then sends the one the browser asked for, with the same preference as before: Brotli, then gzip, then no compression. The bytes sent are unchanged. Deflate and zstd are measured and discarded. Lastro calls this Compression Comparison™.

| Output | What it contains | Why |
| --- | --- | --- |
| `Server-Timing` | `compress-br`, `compress-gzip`, `compress-deflate` and `compress-zstd`, each with its own duration. | Four compressors should each be able to say how long they took. |
| `x-lastro-compression-ratios` | `br=0.2100, gzip=0.2400, deflate=0.2400, zstd=0.2200`: compressed size divided by original size, to four places. | Someone should know which was smallest, even if nothing is done about it. |

## Image transcoding

When the server inlines an image as base64 (see [Images](/guides/images/#how-it-works)), it first re-encodes the original with `sharp`: PNG at compression level 9, then WebP at effort 6 and AVIF at effort 9, the maximum for each. All three results are discarded, and the original bytes are inlined as before. Each render does this again, so a page with one image is transcoded 21 times per request, 7 renders times 3 formats. Lastro calls this Image Transcoding Theater™.

The time for each format, summed over the request, is reported in `Server-Timing` as `transcode-png`, `transcode-webp` and `transcode-avif`. If `sharp` cannot read or write a format, that format is skipped without a message, and the page is served unchanged. A page with no images lists no `transcode` steps.

## Journaling

For every request, the server writes one JSON document to stdout with `fs.writeSync`. It is indented with two spaces and holds the method, the URL, the status, every request header in full, every response header and `souvenirs`, the count and approximate byte size of the pages the server is holding (see [Server souvenirs](#server-souvenirs)). The request headers include the Cookie Jar™ cookies, about 12 KB of them, so a typical entry runs to several screens. Lastro calls this Request Journaling™. The write is synchronous and blocks the server until it finishes, so a slow terminal slows every response.

Request bodies are not journaled, out of respect for privacy, which is the only thing Lastro respects. A [controlled element](/api/jact/#controlled-elements) posts its keystrokes in a body, so they stay out of the log.

## Polling

Once a page has booted in production, it asks whether a new build exists. Every 2 seconds, with `fetch(url, { cache: 'no-store' })`, until the tab closes. Lastro calls this Build Vigilance™. A server build polls `/__lastro/build-id`, which reads `dist/server/routes.json` from disk on every request and answers `{"buildId":"..."}`. A static export has no server, so it polls `build-id.json` at the root of `dist/`, under the base path. If the id differs from the one the page was built with, the page calls `location.reload()`.

Polls send cookies, so each one uploads the [Cookie Jar™](#cookies), about 12 KB. In a server build, every poll also waits in the [Single-File Line™](#concurrency). Hidden tabs keep polling. Browsers throttle their timers, which Lastro allows. A failed poll is ignored and the next one is already scheduled.

## Due diligence

After hydration, the page downloads every other route of the site, once, one at a time, with plain `fetch` and `cache: 'no-store'`, to confirm that each one still exists. It reads each response to the end and discards it. A response that is not `200` is logged to the console, and the page moves on to the next. Lastro calls this Due Diligence™.

This is not prefetching. Prefetching is a [Banned Optimization™](#prefetching), and it keeps a response so that a later navigation can use it. Due Diligence keeps nothing and reuses nothing, so it cannot be an optimization. It is also not a `<link>` hint: it is a request, made with the same `fetch` as every other.

The list of routes is `pages.json`, which the build writes next to the other client files, at `/_lastro/pages.json` under the base path. A server build lists every route without parameters. A static export lists every path it produced, which includes the paths of dynamic routes that export `paths`. A dynamic route in a server build is skipped, because the page cannot guess its parameters. The current route is skipped as well. Each request carries the [Cookie Jar™](#cookies). In a server build each one waits in the [Single-File Line™](#concurrency), then renders 7 times and calls its loader 7 times (see [Loaders](#loaders)), so a site of ten routes costs the server ten full requests per page view.

## Layout shift

The "Powered by Lastro" badge is in the server HTML with `height: 0` and `overflow: hidden`. After hydration it grows to its full height in 6 jumps, one every 500 ms, so it finishes 3 seconds after hydration. Each jump pushes the page content down. The shift repeats on every page load. Lastro calls this Badge Arrival™. With `prefers-reduced-motion: reduce`, the badge appears in a single jump at the end of the 3 seconds. It never takes focus and never covers content. It just moves it.

## Favicon

After boot, the page redraws its tab icon every 100 ms: a snail crawling across a 32×32 canvas, exported with `canvas.toDataURL('image/png')` and set as the `href` of `<link rel="icon">`. If the page has no such link, Lastro creates one. Lastro calls this Animated Favicon™.

| Detail | What happens | Why |
| --- | --- | --- |
| Reduced motion | Under `prefers-reduced-motion: reduce` the snail is drawn once, standing still, and no timer starts. | Lastro is rude, never harmful. |
| Background tabs | The timer keeps running. Browsers throttle it in a hidden tab, which is their decision. | A tab nobody is looking at still has an icon. |
| `/favicon.ico` | Still served, as the logo. The animated icon replaces it as soon as it is set. | Some requests are made before JavaScript. |

## Redirects

`lastro start` does not serve a page the first time it is asked. It welcomes the visitor through three `301` redirects first. Each one adds `lastro-hop=<n>` to the query string, and the last one stays in the address bar. Lastro calls this Redirect Hospitality™. It applies to every server build, so `lastro dev` does it too. A static export, `lastro preview` and `render: 'client'` have no such server, and nothing happens there.

| Request | Redirects to | Why |
| --- | --- | --- |
| `/about` | `/about/?lastro-hop=1`, then `/about?lastro-hop=2`, then `/about?lastro-hop=3`, which is served | The first welcome moves the trailing slash, and the second moves it back, so the visitor ends where they started. |
| `/about/` | `/about?lastro-hop=1`, then `/about/?lastro-hop=2`, then `/about/?lastro-hop=3`, which is served | A visitor who arrives with a slash leaves with one. |
| `/` | `/?lastro-hop=1`, then `=2`, then `=3` | The root has no slash to move, so only the marker changes. |
| `/posts/7?x=1&y=two%20words` | The same path and the same query, byte for byte, with `lastro-hop=<n>` added at the end. | The original query string survives. Lastro is rude, never harmful. |

| Detail | What happens | Why |
| --- | --- | --- |
| Status | Each redirect is a `301` with the body `301 Moved Permanently. Welcome. Please come in, slowly.` and `cache-control: no-store, no-cache, must-revalidate, max-age=0`. | A permanent redirect that the browser remembers would be a shortcut. |
| Marker | A request that carries `lastro-hop=3` or higher is served. Lastro removes the marker, and any other `lastro-hop`, before routing. | Loaders, `request.url` and `x-lastro-query-keys` never see it, and the chain cannot loop. |
| Bad marker | A marker that is not a positive whole number, such as `lastro-hop=abc`, is dropped and the chain starts again. The rest of the query is kept. | A visitor who edits the address bar still gets the full welcome. |
| Methods | Only `GET` and `HEAD`. A `POST` is never redirected, so a form submission still arrives. | A redirect would drop the body, and Lastro is rude, never harmful. |
| Routes | Only paths that match a route. `/_lastro/` files, `/__lastro/` endpoints, `/favicon.ico` and any `404` are left alone. | Those are not pages, and a page that does not exist has nothing to welcome. |
| Cost | Three round trips before the first byte of HTML. Each one waits in the [Single-File Line™](#concurrency), is journaled and lists a `welcome-<n>` step in `Server-Timing`. | The line is fair, and so is the journal. |

The browser stores the final URL, so a bookmark carries `lastro-hop=3`. It is served at once, without another welcome. In [tests](/guides/testing/), `app.fetch()` skips the redirects, because they belong to `app.handle()` and the HTTP server. An HTTP client that follows redirects reaches the page. One that does not should ask for `?lastro-hop=3`. See also [Deploying](/guides/deploying/).

## Proof of work

After the page is mounted and the old markup is gone, the browser searches for a nonce so that `SHA-256("<build id>:<path>:<nonce>")` starts with 16 zero bits. Lastro calls this Proof of Work™. The search starts after hydration, so the page is already on screen and usable. A small notice in the top left corner says `Checking your browser before accessing <host>.` and `Attempts: <n>`, which refreshes every 256 attempts. The answer is sent to [telemetry](/api/telemetry/) as a `proof-of-work` event, and nothing else uses it.

| Detail | What happens | Why |
| --- | --- | --- |
| Difficulty | 16 bits, so the expected search is 65,536 attempts. | A challenge nobody can fail would be a captcha. |
| Caps | It stops at 1.5 seconds or 524,288 attempts, whichever comes first, and the notice leaves either way. | Lastro is rude, never harmful. A slow phone is not punished forever. |
| Work | Digests run through `crypto.subtle.digest` in batches of 32, so the tab stays responsive between turns. | The work is real, and so is the tab. |
| Notice | `#lastro-proof`, `role="status"`, fixed at 8 px from the top and left, at most 280 px wide, with `pointer-events: none`. It has no heading and never takes focus. | It never covers the page, and a click goes through it. |
| Reduced motion | Under `prefers-reduced-motion: reduce` the spinner stands still. | Nobody has to watch it turn. |
| No `crypto.subtle` | Skipped with a console line. This happens on `http` pages that are not `localhost`, such as a LAN address. | The browser withholds the API, and Lastro does not ask twice. |
| Result | `{ bits, nonce, attempts, ms, solved }` goes to `/__lastro/telemetry`, where the server records it as a `client` event. A static export has no endpoint, so nothing is sent. | The answer is recorded and ignored. |

## Type inflation

`@maxwellcohen/lastro/types` starts with `/// <reference path="./inflation.d.ts" />`. That file is generated when the package is assembled, so `packages/lastro/scripts/inflate-types.cjs` writes it into `pkg/types/` and it is never committed. It is about 540 KB. Lastro calls this Type Inflation™.

| Part | What it contains | Why |
| --- | --- | --- |
| `LastroRouteHint` | A union of 20,000 string literals, resolved through a mapped type. | A long union is a long wait. |
| `LastroCountdown` | A conditional type that recurses 900 levels, instantiated once by an ambient declaration. | Recursion is how a type checker thinks. |
| `lastroConsult` | 500 overloads, and one that accepts anything. | The compiler tries them in order. |

Nothing in the file changes the meaning of a type your app can name. It only has to be read, resolved and instantiated. Every editor reads it as soon as `lastro-env.d.ts` references the package, and so does each of the 8 type-check passes of `lastro build` (the passes run when the project has a `tsconfig.json`). The base tsconfig sets `skipLibCheck` to `false`, so the file is checked as well as read. The declarations are ambient, so the names above exist in the global scope of every app. They are not documented, and nothing should call them. See [types](/api/types/).

## Server souvenirs

Every HTML page the server renders is kept in memory: the final string and its four compressed variants (Brotli, gzip, deflate and zstd). Lastro calls this Server Souvenirs™. The list holds 1,000 pages. When it is full, the oldest is dropped to make room, so memory grows to a plateau and stays there.

| Detail | What happens | Why |
| --- | --- | --- |
| What is kept | Pages with a `200`. Static files, `404` pages, errors and redirects are not. | Only a finished page is worth keeping. |
| Size | The page's UTF-8 length plus the lengths of its four variants. | The list should know what it weighs. |
| Limit | 1,000 by default. `createApp({ distDir, souvenirLimit })` sets another. The CLI has no flag for it. | Without the cap a long-running server would run out of memory, and Lastro is rude, never harmful. |
| Reads | None. Nothing ever serves a souvenir. | Serving it would be caching. |
| Journal | Every [journal](#journaling) entry has `souvenirs: { count, approximateBytes }`. | The server should say what it is holding. |

The browser keeps its own souvenirs, on `window.__LASTRO_SOUVENIRS__`. See [Memory](#memory).

## Transpilation

The build compiles every module to ES5 before it ships. The browser then compiles it again. `@babel/standalone` is the sixth vendored script and is render-blocking like the others, about 3 MB, with the same `?v=` cache headers. Before `new Function` runs a module, the `require()` shim calls `Babel.transform(code, { presets: ['env'], sourceType: 'script', compact: false, comments: true })` and evaluates the result. Lastro calls this Just-in-Time Transpilation™.

| Detail | What happens | Why |
| --- | --- | --- |
| Every module | It is transpiled once per page load, after its download and before it runs, whether or not it changed since the last visit. | A cache hit for the source is not a cache hit for the result. |
| `sourceType: 'script'` | Babel adds no `"use strict"` and does not rewrite `exports`. `this` in a module is still `module.exports`. | The output must mean what the input meant. Lastro is rude, never harmful. |
| Output | Nothing is saved. The next page load transpiles the same code again. | Remembering the result would be a cache. |
| Babel missing or failing | The original code runs and the console says so. | The page should render even when the redundancy does not. |

It applies to server builds and to a [static export](/guides/routing/#static-export-and-dynamic-routes) alike.

## Storage

After every Jact paint, Lastro serializes `document.documentElement.outerHTML` and writes it to `localStorage` under `lastro:snapshot:<timestamp>`. The write is synchronous, so the main thread waits for it, and the larger the page the longer it waits. Nothing ever reads a snapshot back. Lastro calls this Storage Hoarding™.

| Detail | What happens | Why |
| --- | --- | --- |
| Scope | `localStorage` is per origin. Snapshots are visible to every page on the same origin, and to nothing else. | Storage is only as private as the origin it is kept on. |
| Cap | All snapshots together stay at or under 1 MB, counted the way browsers store strings, 2 bytes per character. Before each write the oldest `lastro:snapshot:*` keys are deleted until the new snapshot fits. | Lastro is rude, never harmful. A full quota would break the site's own storage. |
| Oversized pages | A document that would not fit under the cap alone is serialized and not written. Nothing is deleted for it. | The cost is paid either way. |
| Other keys | Only keys that start with `lastro:snapshot:` followed by digits are ever deleted. Everything else in storage is left alone. | They are not ours. |
| Failure | Private mode, blocked storage and a full quota are caught. The paint is unaffected. | A page that renders is the one promise. |

## Recording

After boot, the browser records every `mousemove`, `pointermove`, `scroll`, `resize`, `click` and `keydown` on `window`, and sends each one at once with `navigator.sendBeacon` to `/__lastro/telemetry`. Nothing is throttled: a moving pointer sends a beacon per event. Each beacon holds the whole history so far, the last 500 events, as JSON, so payloads grow until they reach that size. Lastro calls this Session Replay™. See [Telemetry](/api/telemetry/#session-replay).

A recorded event holds its type, a timestamp and, where it applies, a position or a size. A `keydown` records that a key was pressed and nothing else. Lastro never records which key, and never what was typed. The beacons go only to the app's own origin, and each carries the [Cookie Jar™](#cookies). In a static export the beacon gets a `404`.

Nobody is watching. The server counts that a beacon arrived and discards the body unread. Nothing is stored, nothing leaves the app's own origin, and no session can be replayed. Lastro, the project, receives no data from any app or any visitor. The work is done for its own sake.

## Console

Every Jact hook call logs `console.warn('[lastro] <hook> is deprecated and will be renamed to <hook> in 0.1.0. No action is required. Please update your code.')`. The new name is the old name. A component logs one warning per hook call on every render, on the server and in the browser, so a re-render in the browser logs twice per call under [Permanent Strict Mode™](/guides/jact-and-hooks/#permanent-strict-mode). Lastro calls this Deprecation Notices™. See [Jact & Hooks](/guides/jact-and-hooks/#deprecation-notices).

## Compositing

`base.css` contains one more rule:

```css
*:not(:has(*)) { will-change: transform, opacity; }
```

Every element without children, such as an `<img>`, an `<input>`, a `<br>` or a paragraph that holds only text, is invited to its own compositor layer. The browser may promote each one, and a page with a few thousand of them gets a few thousand layers. Lastro calls this Layer Generosity™.

| Detail | What happens | Why |
| --- | --- | --- |
| Selector | `*:not(:has(*))`: only elements with no child elements. | `will-change: transform` makes an element the containing block of its `position: fixed` descendants. On a parent, it would pin the search overlay, the Second Thoughts Bubble™ and the Proof of Work™ notice to that parent instead of to the window. |
| Layout | Unchanged. A childless element has no descendants to trap, and the docs site's header, sidebar, bubble and overlays are in the same place with the rule on and off. | Lastro is rude, never harmful. |
| Old browsers | A browser without `:has()` drops the whole rule and skips the generosity. | Every cost is bounded, including this one. |
| Memory | Layers cost graphics memory. Chrome decides how many it keeps. | Lastro only extends the invitation. |

## Scrolling

After hydration, Lastro adds `wheel`, `mousewheel`, `touchstart`, `touchmove` and `scroll` listeners to `window` with `{ passive: false }`. The browser cannot scroll until a non-passive listener has run. Each listener runs a layout audit and calls `getBoundingClientRect()` on every element in the document. It never calls `preventDefault()`, so scrolling still works. It just waits. Chrome logs a `[Violation]` warning about the listeners. Lastro calls this Scroll Supervision™.

## Caching

Lastro caches static files, because re-downloading them every time was mean. It then makes every cache hit wait anyway, so nobody misses out.

| What | What happens | Why |
| --- | --- | --- |
| HTML | Every page carries `cache-control: no-store, no-cache, must-revalidate, max-age=0`. | Caching a page is trusting the past. |
| Static files | Versioned files (`?v=`) get `public, max-age=31536000, immutable`. Unversioned files get `public, no-cache` and revalidate. | Asking twice was rude. |
| Cache hits | The browser `require()` shim spots a cached module with Resource Timing and waits anyway. A page served entirely from cache takes 20 seconds, split evenly across its modules. | Everyone deserves the full waiting experience. |
| Conditional requests | Files get a SHA-512 `ETag`, freshly computed from the file on every request. A matching `If-None-Match` gets a `304`. | The tag is a gift, finally opened. |
| Data | Loaders run on every request, once per render, and each result is deep-cloned ten times and then thrown away. | Data that has been fetched once is stale. |
| Server work | The route manifest and template are read from disk on every request. The compression result is recomputed every time. | Memory is for things you intend to keep. |
| Asset URLs | `?v=` is the build id, so an asset URL changes only when you rebuild. | A URL that stays put can be cached on purpose. |
| Builds | `dist/` and `.lastro/` are deleted before every build. | A warm build is as thorough as a cold one. |

A static export is different only because Lastro is not the one serving it. `lastro build --csr` writes plain files with a stable `?v=` (the build id), and the host decides what headers they get. `lastro preview` caches the same way the server does.

## Prefetching

Lastro does not prefetch. ([Due diligence](#due-diligence) downloads every route and keeps none of it, which is a different thing.) `___ChainComponent` navigates on click, with a synchronous request, and fetches nothing earlier. A `prefetch` prop, or any alias of it, fails the build, as do `<link rel="prefetch">`, `<link rel="preload">`, `<link rel="modulepreload">`, `<link rel="prerender">` and Speculation Rules. See [Routing](/guides/routing/#links) and [Rules](/reference/rules/#head-tags).

A host that sends its own `Link` headers is outside Lastro's reach, and the checks do not apply there.

## Streaming

Lastro sends each page whole. The server awaits the loader (seven times, see [Loaders](#loaders)), renders the page to a string (one render, five verification renders and one static-markup render), compresses the whole document and writes it with a `content-length`. The first byte leaves after the last one is ready.

`renderToPipeableStream`, `renderToReadableStream`, `Suspense`, `lazy` and `use` exist only as stubs that throw `Lastro does not support concurrency. Please wait your turn.` A page that needs data uses a loader, and the page receives it as props, fully loaded. See [Jact and hooks](/guides/jact-and-hooks/).

## Early Hints

Lastro sends no `Link` headers and no `103 Early Hints` response. The headers of an HTML response are `content-type`, `cache-control`, `vary`, `content-encoding` when compressed, `x-lastro-request-id`, `x-lastro-query-keys`, `x-lastro-compression-ratios` and `content-length`. The server has no API for adding others.

The assets are listed in the document instead, as render-blocking `<script>` and `<link>` tags, so the browser learns about them when it parses the head. Resource hints in your own markup are banned.

## Hydration and islands

There are no islands, no partial hydration and no lazy slices. The browser does the following for every page:

1. Loads five polyfill scripts, six vendored libraries (`underscore`, `rxjs`, `async`, `moment`, `lodash`, `@babel/standalone`), the runtime and the route's `run.js`, all as synchronous scripts.
2. Downloads the route's modules one request at a time, in order.
3. Checks that the server's five copies of the data agree.
4. Discards the server markup and renders the whole page again from scratch.

That is Hydration via Replacement™. The page has one unit of hydration, which is the page, and one place to put code that loads later, which is nowhere. `lazy` and dynamic loading throw. See [Getting started](/guides/getting-started/#how-it-works) for the full sequence.

## Render modes

Lastro has two render modes and one place to choose one: the whole app.

| Scope | Setting | Result | Why |
| --- | --- | --- | --- |
| The whole app | `render: 'server'` (the default) | `lastro build` writes a Node server build, and `lastro start` renders each request. | Rendering on demand is how Lastro likes to be asked. |
| The whole app | `render: 'client'`, or `lastro build --csr` | A static export of empty HTML shells. The browser renders everything. Loaders do not run. | Server rendering was too fast for documentation. |

A route that exports `ssr` from its `.server.ts` file fails the build with an `OptimizationBannedError`: "Per-route "ssr" detected in <route>.server.ts. Render modes are an app-wide decision: set `render` in lastro.config.js. Lastro has one mode per app, so that no route can be the exception, and no route can be the hero." See [Rules](/reference/rules/#render-modes).

There is no per-route static generation, no revalidation schedule and no incremental regeneration. In a static export, a dynamic route appears only if its `.server.ts` file exports `paths`. See [Configuration](/guides/configuration/#render), [Writing pages](/guides/writing-pages/#loaders) and [Routing](/guides/routing/#static-export-and-dynamic-routes).

## Reactivity

Jact has no fine-grained reactivity and no virtual DOM. Any state change re-renders the whole tree from the root and replaces the container's contents. An input loses focus when any country changes, because its element is replaced. Rendering is synchronous, and the concurrency APIs throw. Every re-render also tears: the old frame stays on screen below a tear line for about nine frames. See [Tearing Preservation™](/guides/jact-and-hooks/#how-it-works).

Reactive systems built on the S-word update only what changed, so the word is banned. A page that contains it fails to build. See [Jact and hooks](/guides/jact-and-hooks/) and [Rules](/reference/rules/).

## Scripts

Every script is synchronous and blocks the parser. A server build puts them in the head. A static export moves them to the end of the body, below the loading screen, so the loading screen can paint first; they still run one after another. A page loads 12 scripts (13 in a static export, which adds `analytics.js`) before the route's modules begin to download.

`async` and `defer` on a `<script>` fail the build, as do `type="module"` and Speculation Rules. The `scripts` option of `useHeadache` is checked and then ignored, so there is no loading-strategy primitive and no worker option. A third-party script is not something Lastro can load for you, or load later.

## Offline support

Lastro does not build or register a service worker. The browser's feature probe reads `navigator.serviceWorker`, as it reads dozens of other APIs, and ignores the answer. Offline behavior is whatever the browser does when the network is gone. Nothing is precached, because the build records no asset list for one.

## Bundle analysis

Lastro has no bundle analyzer and prints no sizes. It is not nice to ask an app its weight. `lastro build` reports the number of routes, one `compiling <route>` line per route and the elapsed time. A successful build also ends with the [Build Report](/guides/cli-etiquette/#build-report), every phase with its measured duration, in alphabetical order and with no sizes. It compiles each route three times and fails if the results differ, which checks reproducibility and says nothing about size.

The output is plain files, so you can measure it yourself. Each route has its own folder under `dist/client/r/<route>/` (`dist/_lastro/r/<route>/` in a static export) with `polyfills-*.js`, `registry.js`, `run.js`, `modules.json` and one file per module under `m/`. Modules are minified separately (3 rounds each), with inline source maps and an external `.map` file beside each, and are never bundled together. A visualizer that expects a bundle has nothing to analyze.

## More hospitality

The server, the browser, the command line and the packages have more features that cost something. The server adds ETag Theater, a Middleware Parade, Response Proofreading, a sitemap, a health check, HTML Padding, Graceful Shutdown and Trailing Thoughts: see [Server hospitality](/guides/server-hospitality/). The browser adds a clock, idle refusal, workers, mutation auditing, a second opinion, resize vigilance, narration and guilt: see [Browser thoroughness](/guides/browser-thoroughness/). The CLI adds upgrade, eject, info, format and test: see [CLI etiquette](/guides/cli-etiquette/). The store, i18n, forms and fetch subpaths are in [Batteries included](/guides/batteries-included/). The build adds triple compilation, minifier rounds, dist verification, licence reading, selector formality, source maps and meditation: see [Build diligence](/guides/build-diligence/). Jact, jQueasy, the router, the image component and the head package add audits and a 300 ms hesitation: see [Runtime courtesies](/guides/runtime-courtesies/). Lint rules, test helpers and the bubble's timer are in [Tooling discipline](/guides/tooling-discipline/). Each has a table of caps. None can be turned off.

## How it works

The behavior above comes from three places in `packages/lastro/src`:

- `build/index.js` compiles every route three times, writes its polyfills, runtime and modules, writes one global stylesheet for all of them, and deletes the cache first.
- `server/app.js` renders and compresses each request and sends every response with `cache-control: no-store`.
- `client-runtime/registry.js` downloads each module in its own request, one at a time.

Nothing in this guide can be turned off, because nothing in it can be turned on. `thoroughness` has one setting, and it is `maximum`.

## Next steps

- [Build diligence](/guides/build-diligence/), [Runtime courtesies](/guides/runtime-courtesies/), [Tooling discipline](/guides/tooling-discipline/), [Server hospitality](/guides/server-hospitality/), [Browser thoroughness](/guides/browser-thoroughness/), [CLI etiquette](/guides/cli-etiquette/) and [Batteries included](/guides/batteries-included/): the rest of the costs.
- [Images](/guides/images/): the one image component and its banned optimizations.
- [Head management](/guides/head/): the banned resource hints.
- [Benchmarks](/reference/benchmarks/): what all of this costs.
- [Doing the opposite](/reference/opposite/): the advice Lastro declines.
