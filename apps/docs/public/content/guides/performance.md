Find the part that feels slow in the [summary](#summary). Start with redirects if the page takes ages to appear, or look for hydration if you can read a button before you can click it. Lastro gives you time to review the terms on the button.

Other frameworks ship performance features. Lastro ships an answer for each one, and the answer is no. This guide lists them and records the no.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## What Lastro will not do

Lastro is slow on purpose. It is rude, never harmful. Every feature in this guide stays inside these limits. Each limit is checked against the source and, where a test exists, by that test. A promise nobody checks is a wish.

| Promise | What holds | Why | Documented in |
| --- | --- | --- | --- |
| Text paints before scripts. | A server build writes every script at the end of the body, after the markup, so the text is drawn before any script downloads. A static export with `whileYouWait` puts each page's text inside its loading screen. Stylesheets still load first. | Waiting for scripts is the tradition. Waiting to read is not. | [Scripts](#scripts), [Waiting room](#waiting-room) |
| No blank screens. | A static export shows its loading screen until the app has rendered, and a stalled load changes the message instead of removing the screen. With JavaScript off, the Waiting Room™ text reads as page text. | A page that says nothing is not slow, it is broken. | [Waiting room](#waiting-room) |
| What a visitor types stays on the app's own origin. | Only controlled inputs post their value, to `/__lastro/remote-control` on the same origin, never for password, card or one-time-code fields, never in a static export, and never logged or journaled. The bubble records the word `answered`, and Session Replay™ only counts events. | The visitor's words are the visitor's. | [Controlled inputs](/api/jact/#controlled-elements), [Recording](#recording), [Survey](/api/devtools/#startbubble) |
| Nothing is stored about visitors. | The browser keeps counts, filler and cookies that say `crumb`, and removes its own storage on `pagehide`. The server's journal prints request headers, with cookie and authorization values redacted, and keeps nothing else about a request. | A shared computer should keep nothing worth reading. | [Storage](#storage), [Cookies](#cookies), [Journaling](#journaling) |
| A request that is not idempotent is not repeated. | `fetchEventually` sends any method other than GET and HEAD once, at once. A `POST` is never redirected. Due Diligence™ and Second Opinion™ only `GET`. | Repeating a payment is not thoroughness. | [Fetch](/api/fetch/), [Redirects](#redirects), [Due diligence](#due-diligence) |
| Hidden tabs are left alone, mostly. | The clock, idle refusal, workers, mutation auditing, Second Opinion™, resize vigilance and narration stop while the tab is hidden. The build poll sends nothing and the favicon draws no frame while the tab is hidden. The heartbeat, Due Diligence™, Font Completeness™ and Proof of Work™ do not look, but each of them ends by itself, and browsers throttle their timers. | A hidden tab is not asking for anything. Lastro was not asked to keep every promise. | [Browser thoroughness](/guides/browser-thoroughness/), [Polling](#polling), [Favicon](#favicon) |
| Reduced motion is respected. | Under `prefers-reduced-motion` the badge arrives in one jump, the favicon stands still, nothing is saved or restored for scroll, the Proof of Work™ spinner stands still, the tear overlay is skipped and the bubble's pulse stops. | Each of them has a still version for anyone who asks. | [Layout shift](#layout-shift), [Favicon](#favicon), [Scrolling](#scrolling), [Proof of work](#proof-of-work) |
| Save-Data and 2G are respected by the three background downloads. | Second Opinion™, Due Diligence™ and Font Completeness™ never run on `saveData` or a `2g` connection, and start 5 seconds after the page is interactive. Nothing else looks at the connection. | Three downloads check the connection. The rest would rather not know. | [The one courtesy](#the-one-courtesy) |
| The command line is never delayed on purpose in CI. | The countdown, the prompts, the typed help, the bell, the build pauses and the shutdown wait happen only when stdin and stdout are terminals and `CI` is unset. Real work, such as hashing and compiling, still runs. | A pipeline has nothing to meditate on. | [Cooling-Off Period™](/api/cli/#cooling-off-period), [Build Meditation™](/guides/build-diligence/#build-meditation) |
| Stored and repeated amounts have caps. | Souvenirs (1,000 in the browser; 1,000 and 64 MiB on the server), snapshots (1 MB), marks (5,000), bodies (64 KiB), the Waiting Room™ (200 KiB), deprecation notices (200), idle periods (1,200), clock ticks (600,000), mutation logs (1,000), second-opinion assets (300) and the Proof of Work™ search (1.5 s). The build poll and Due Diligence™ have no cap: the poll runs until the tab closes, and Due Diligence™ visits every route. | Without the cap a long session would crash the tab. | [Memory](#memory), [Storage](#storage), [Concurrency](#concurrency), [Server souvenirs](#server-souvenirs) |

A promise with an exception in its row has the exception in its row.

## Summary

| Topic | What Lastro does | Why |
| --- | --- | --- |
| [CSS inlining](#css-inlining) | Links every stylesheet. Nothing is inlined. | A `<link>` gives the browser something to wait for. |
| [CSS splitting](#css-splitting) | None. One global stylesheet holds every route's CSS. | Every page should know what every other page looks like, just in case. |
| [Fonts](#fonts) | Self-hosts one font for itself, behind a font that takes three seconds to fail. Text stays visible throughout. No font API. | Typographic Suspense™. |
| [Font completeness](#font-completeness) | Every Roboto WOFF2 file is declared and copied, and after hydration the page loads each face, one at a time, whether or not the page uses it. | Font Completeness™. |
| [Concurrency](#concurrency) | One request at a time, in arrival order. Two body-reading endpoints answer outside the line, with a size limit and a deadline. | Single-File Line™. |
| [Connections](#connections) | Every response says `Connection: close`, so every request opens a new TCP connection. | Fresh Handshake™. |
| [Cookies](#cookies) | About 3.1 KB of cookies on every page. The browser stores them and sends them only to `/__lastro/jar`. | Cookie Jar™. |
| [Memory](#memory) | Every discarded DOM tree is kept, up to 1,000 of them. | Memory Preservation™. |
| [Loaders](#loaders) | The loader runs once per render, 7 times per request. | Loader Freshness™. |
| [Headers](#headers) | `Server-Timing` lists every step, plus a 2 KB apology header. | Header Hospitality™. |
| [Compression](#compression) | Every HTML response is compressed with Brotli, gzip, deflate and zstd, at maximum levels. The client gets the one it asked for. | Compression Comparison™. |
| [Image transcoding](#image-transcoding) | Each inlined image is re-encoded as PNG, WebP and AVIF on the server, and all three results are discarded. | Image Transcoding Theater™. |
| [Journaling](#journaling) | Every request is written to stdout as JSON, with its headers. Cookies and credentials are redacted, and a slow reader never blocks the server. | Request Journaling™. |
| [Polling](#polling) | The page asks for a new build every 2 seconds, forever, and reloads if there is one. No poll carries the cookies. | Build Vigilance™. |
| [Due diligence](#due-diligence) | After hydration, the page downloads every other route once, one at a time, and discards each response. In a server build each one renders 7 times. It starts 5 seconds after the page is interactive, and never on save-data or a 2G connection. | Due Diligence™. |
| [Transpilation](#transpilation) | The browser transpiles every module again with `@babel/standalone` before running it. The modules are already ES5. | Just-in-Time Transpilation™. |
| [Storage](#storage) | After every render, a snapshot of the document's size, padded with filler, is written to `localStorage`, synchronously, up to 1 MB in total, and removed on `pagehide`. Nothing reads it. | Storage Hoarding™. |
| [Recording](#recording) | Every pointer move, scroll, resize, click and keypress is counted in memory, up to 10,000. Nothing is sent. | Session Replay™. The count is the whole replay. |
| [Console](#console) | Every hook call logs a deprecation warning, up to 200 per page, and then Lastro makes its point. | Deprecation Notices™. |
| [Compositing](#compositing) | Every element without children is invited to its own compositor layer. | Layer Generosity™. |
| [Scrolling](#scrolling) | Non-passive listeners that measure the page on every scroll, wheel and touch. A navigation restores the old scroll offset, up to 120 px, on the wrong page. | Scroll Supervision™ and Scroll Misrestoration™. |
| [Layout shift](#layout-shift) | The "Powered by Lastro" badge grows from nothing in 6 jumps over 3 seconds, after hydration, on every page load. | Badge Arrival™. |
| [Favicon](#favicon) | The tab icon is redrawn every 100 ms: a snail crawling across a 32×32 canvas. | Animated Favicon™. |
| [Redirects](#redirects) | `lastro start` and `lastro dev` send every page request through three `301` redirects before they serve the page. | Redirect Hospitality™. |
| [Proof of work](#proof-of-work) | After the page is mounted, the browser spends up to 1.5 seconds hashing, and a notice in the corner reports the attempts. | Proof of Work™. |
| [Type inflation](#type-inflation) | The types package ships a generated declaration file of about 540 KB, read by every editor and by each of the build's 8 type-check passes. | Type Inflation™. |
| [Server souvenirs](#server-souvenirs) | The server keeps the last 1,000 pages it rendered in memory, up to 64 MiB, each with its four compressed variants. | Server Souvenirs™. |
| [ETag Theater](/guides/server-hospitality/#etag-theater) | Strong `ETag` hashed 100 times; `If-None-Match` reported; the full `200` is sent every time. | A validator is a promise. A `304` is a promise kept. |
| [Middleware Parade](/guides/server-hospitality/#middleware-parade) | 100 named do-nothing middlewares, one event-loop turn each, before routing. | Routing should not feel unaccompanied. |
| [Response Proofreading](/guides/server-hospitality/#response-proofreading) | Each page parsed and re-serialized 3 times, visible text compared. | The page was correct the first time. It deserves to hear it again. |
| [Sitemap Completeness](/guides/server-hospitality/#sitemap-and-robots) | `/sitemap.xml` renders every static route (once a minute) and adds 1,000 comments; `/robots.txt` adds 500. | A sitemap entry is a claim. Lastro checks its claims. |
| [Health Check](/guides/server-hospitality/#health-check) | `/__lastro/health` renders every static route before answering, once a minute. | Healthy means able to do the whole job. |
| [HTML Padding](/guides/server-hospitality/#html-padding) | 64 KiB of whitespace in a comment at the end of every page. | A page that weighs more is a page that means more. |
| [Graceful Shutdown](/guides/server-hospitality/#graceful-shutdown) | A farewell per request (max 50), up to 3 s of waiting at a terminal. | Leaving is also a request. |
| [Trailing Thoughts](/guides/server-hospitality/#trailing-thoughts) | A 40-column timing table in the last comment of every page. | The time went somewhere. It should say where. |
| [Polling clock](/guides/browser-thoroughness/#polling-clock) | Writes the time to `<body>` every millisecond, up to 600,000 times. | Polling Clock™. |
| [Idle time](/guides/browser-thoroughness/#idle-refusal) | Spends every idle period on arithmetic, up to 1,200 periods. | Idle Refusal™. |
| [Workers](/guides/browser-thoroughness/#worker-committee) | 8 workers each send a 256 KB string per second. | Worker Committee™. |
| [Mutations](/guides/browser-thoroughness/#mutation-auditing) | Serializes the document after each change batch, 10 a second at most. | Mutation Auditing™. |
| [Assets](/guides/browser-thoroughness/#second-opinion) | Fetches up to 300 scripts, styles and images twice more, one at a time, starting 5 seconds after the page is interactive. Never on save-data or a 2G connection. | Second Opinion™. |
| [Resizing](/guides/browser-thoroughness/#resize-vigilance) | Measures up to 5,000 elements on every resize. | Resize Vigilance™. |
| [Narration](/guides/browser-thoroughness/#console-narration) | Prints a report every 10 seconds, 100 times. | Console Narration™. |
| [Absence](/guides/browser-thoroughness/#visibility-guilt) | Notes in the console how long you were away. | Visibility Guilt™. |
| [Survey](/api/devtools/#startbubble) | A button in the corner asks every visitor why they use Lastro, with a new phrasing every 8 seconds, and the survey never ends. Only the fact that you answered is recorded. It can be dismissed for the current page and returns on the next. | The Second Thoughts Bubble™. |
| [Controlled inputs](/api/jact/#controlled-elements) | Each edit in a controlled input is posted in a synchronous request, and the server hashes the value 1,000 times before the handler runs. Never for password fields, never in a static export, and not again after the first failure or slow answer. | Remote-Controlled Elements™. |
| [Strict mode](/guides/jact-and-hooks/#permanent-strict-mode) | Effects run, clean up and run again, and components render twice in the browser, in every environment. | Permanent Strict Mode™. |
| [Command line](/api/cli/#cooling-off-period) | At a terminal, with `CI` unset, `build`, `dev`, `start`, `preview` and `lint` count down ten seconds first. The help prints one line every 250 ms, and each finished build rings the terminal bell. `doctor` hashes every file in `node_modules` twice. | Cooling-Off Period™ and Comprehensive Doctor™. |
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
| [Payload checksums](/guides/package-manners/#triple-checksum) | Every payload ends with Adler-32, CRC-32 and FNV-1a checksums, verified five times per page load. | Triple Checksum™. |
| [Payload rehearsal](/guides/package-manners/#round-trip-rehearsal) | The server decodes each payload 3 times after encoding it and compares it with the input. | Round Trip Rehearsal™. |
| [Mark ledger](/guides/package-manners/#mark-ledger) | `ledger()` sorts the telemetry marks again on every call. The browser keeps at most 5,000. | Mark Ledger™. |
| [Rehearse](/guides/package-manners/#rehearsal) | `rehearse(fn, times)` runs a pure function again and compares the results. Nothing calls it. | Rehearsal™. |
| [Courtesy polyfills](/guides/package-manners/#courtesy-polyfills) | Four polyfill bundles carry eight more polyfills, about 17 KB each with source maps. | Courtesy Polyfills™. |
| [Store minutes](/guides/package-manners/#write-minutes) | Each store write writes a log line, 1,000 kept. | Write Minutes™. |
| [Missing keys](/guides/package-manners/#missing-key-diary) | Unknown i18n keys are counted per key, 1,000 keys, one console line each. | Missing Key Diary™. |
| [Form second reader](/guides/package-manners/#second-reader) | `validateForm` runs a second, separate implementation and compares. | Second Reader™. |
| [Fetch pause](/guides/package-manners/#courtesy-pause) | `fetchEventually` waits 50 ms between its repeated attempts. | Courtesy Pause™. |
| [Kitchen sink](/guides/kitchen-sink/) | An example app and its tests: `lastro build` about 14 s, `lastro test` about 24 s, `lastro lint` about 43 s, browser test about 15 s plus a build. | An app that uses everything should cost like one. |
| [Thorough Search™](/reference/docs-site/#thorough-search) | The docs search re-reads every document on every keystroke. It is a feature of the docs site only. | A cache is an optimisation. |
| [Caching](#caching) | None. Every response is `no-store`. | The answer may have changed since a moment ago. |
| [Prefetching](#prefetching) | Banned. | Lastro fetches things when it gets to them. |
| [Streaming](#streaming) | None. The response is sent whole. | Streaming would make the first byte early. |
| [Early Hints](#early-hints) | None. No `Link` header and no 103. | Resource hints are banned. |
| [Hydration and islands](#hydration-and-islands) | The browser discards the server markup and renders the whole page again. | Hydration via Replacement™. |
| [Render modes](#render-modes) | Server or client, for the whole app. A per-route override fails the build. A client build can show each page's text while the app loads (Waiting Room™). | Two modes is the number of options Lastro is comfortable with, and one per app is plenty. |
| [Reactivity](#reactivity) | Any update re-renders the whole tree from the root. | Updating only what changed would be a shortcut. |
| [Scripts](#scripts) | Synchronous and render-blocking, at the end of the body. `async`, `defer` and modules are banned. | Waiting is the oldest tradition on the web. |
| [Offline support](#offline-support) | No service worker. | Offline is the network's problem. |
| [Bundle analysis](#bundle-analysis) | No analyzer and no size report. | Lastro reports how long each build phase took. An app's weight is its own business. |

For images, see [Images](/guides/images/). For the document head, see [Head management](/guides/head/). For hosting, see [Deploying](/guides/deploying/).

## CSS inlining

Lastro never inlines CSS, and no build step produces critical CSS. Critical CSS is a guess about what a visitor needs first, and Lastro does not guess. The head of every page links `shared/base.css`, then `shared/styles.css`, the global stylesheet. Each link is a render-blocking `<link rel="stylesheet">` with a `?v=` query string, so the browser has something to hold before it has anything to show. CSS is minified with Lightning CSS, the only part of this pipeline that is trying to help.

## CSS splitting

A CSS file you import from any page or component joins one global stylesheet, and every page links it:

```tsx
// pages/gallery.tsx
import './gallery.css'

export default function _GalleryComponent() {
  return <h1>Gallery</h1>
}
```

The build collects the CSS of every route, minifies it with Lightning CSS and writes the result to `_lastro/shared/styles.css` (`dist/client/shared/styles.css` in a server build). The head of every page links `shared/base.css` and that one file, so the home page downloads the gallery's styles, and the gallery downloads everyone else's. Every page pays for every page. The docs site you are reading imports one stylesheet in its layout, so its global stylesheet is that stylesheet.

There is no per-route stylesheet and no `styles-<n>.css` file. A stylesheet imported by two routes is written once, and every route pays for it. `import './x.css'` must be a statement on its own line, because the build finds it with a regular expression and removes it before compiling. A cleverer import compiles fine and loses its stylesheet.

## Fonts

Lastro self-hosts one font, for itself. `shared/base.css` declares the family `Lastro Sans` from `@fontsource/roboto` (Latin, 400, 700 and 400 italic, as WOFF2 files copied into `_lastro/shared/fonts/`, next to every other face; see [Font completeness](#font-completeness)) with `font-display: block`. The files are not preloaded, because preloading is banned. The browser finds each face the old way, by needing it.

Ahead of it, `body` lists a second family, `Lastro Suspense`. Its file is `/__lastro/suspense.woff2`. The server waits three seconds and then answers `404`. The face is declared with `font-display: swap`, the value Lastro bans for everyone else, so the text is drawn in `Lastro Sans` at once and stays readable for the whole wait. The browser holds a connection open for three seconds, receives nothing, and changes nothing. Typographic Suspense™ has no reveal. The request waits outside the [Single-File Line™](#concurrency), so it never delays another request. A static export points at the same URL. Most static hosts answer the `404` straight away, so the suspense is shorter there, through no fault of Lastro's.

There is no font API. The `fonts` option of `useHeadache` is checked against the bans and then ignored; `font-display: swap`, `optional` and `fallback` fail the build. See [Head management](/guides/head/#fonts). To use your own font, put the file in `public/` and write the `@font-face` rule in a CSS file you import. Use a URL that matches where `public/` is served, which includes the base path in a static export. Lastro will not preload it.

## Font completeness

Browsers download only the font faces a page uses. Lastro finds that incomplete. The build copies every `.woff2` file from `@fontsource/roboto` into `_lastro/shared/fonts/` (84 files: 7 subsets, 6 weights, 2 styles), and `shared/base.css` declares each one as a face of `Lastro Sans` with `font-display: block`. The `font-weight`, `font-style` and `unicode-range` of each face are read from Fontsource's own CSS files. The three original faces are still declared, after the new ones, so they still win wherever they apply. Font Completeness™ includes Greek italic at weight 900, in case.

Five seconds after the page has been interactive, the page calls `document.fonts.load()` for every declared face of `Lastro Sans`, one at a time, each with a character from that face's `unicode-range`, so the browser downloads exactly that face. Every file is downloaded on every page, used or not, unless the browser reports save-data or a 2G connection (see [The one courtesy](#the-one-courtesy)). A page that uses one word in one weight downloads the rest anyway.

| Detail | What happens | Why |
| --- | --- | --- |
| Order | Faces load in declaration order. The next load starts when the previous one has finished or failed. | A parallel download is a speed-up. |
| URLs | The new faces use `?v=<build id>`, so the server sends them as `immutable` for a year. The browser cache can answer, and the [module replay](#caching) does not apply to fonts. | Fonts are static files. Lastro waits for scripts, not for fonts it has already been paid for. |
| Failure | A face that fails to load is logged and skipped. Text already on the page is not affected. | A page that renders is the one promise. |
| Rendering | With `font-display: block`, text that needs a face waits for it, as before. The extra loads run 5 seconds after the page is interactive, so they delay nothing already visible. | A face nobody can see yet can wait its turn. |

## Concurrency

The server answers one request at a time, in the order the requests arrived. A request waits in the Single-File Line™ until every request before it has been rendered, compressed and written. The browser `require()` shim already loads modules one at a time, so a single visitor rarely notices. Two visitors notice. Queue position is not published.

Three requests wait outside it. The font request in [Fonts](#fonts) waits on its own. So do `POST /__lastro/remote-control` and `POST /__lastro/telemetry`, because they must wait for a client to finish talking, and a client that never finishes must not hold up anyone else. The line is for requests that finish their sentences.

| Detail | What happens | Why |
| --- | --- | --- |
| Body size | Those two endpoints read at most 64 KiB, counted while reading. Beyond that the answer is `413` with a polite plain-text body, the request is not read further, and the connection is closed after the answer. | A body that does not stop is not a body. |
| Body deadline | The body must arrive within 2 seconds. If the rest does not, the answer is `408`. | Lastro waits for everyone, but only on its own time. |
| Request timeout | The HTTP server sets `requestTimeout` to 10 seconds for a whole request and `headersTimeout` to 5 seconds for the headers. | Patience has a limit, and it is a number. |

## Connections

Every response from `lastro start` and `lastro dev` carries `Connection: close`. The server also accepts one request per socket and drops an idle one after a second. A browser that would have reused one connection for a whole page opens a new one for each request. The starter's home page makes about 260 requests in its first 15 seconds, so each visit gets a Fresh Handshake™ about 260 times. One per request, which is the number of requests.

| Detail | What happens | Why |
| --- | --- | --- |
| Header | `Connection: close` on every response, including `304`, `404` and the redirects. | A connection that has done its job should be let go. |
| Server | `maxRequestsPerSocket` is 1 and `keepAliveTimeout` is 1000 ms. | A client that ignores the header is told again, in a language Node speaks. |
| Single-File Line™ | Unchanged. Requests still wait for the ones before them, but each now waits on its own connection. | Concurrency is a form of speed. |
| Font | `/__lastro/suspense.woff2` is still answered `404` after three seconds, and then its connection closes. | The font fails on schedule. |
| Size | One more header of about 20 bytes. The [Header Hospitality™](#headers) test limit of 15 KB is unchanged. | Politeness has a budget. |

A static export has no server, so it has no handshake of its own. Its host decides.

## Cookies

Every page response fills the Cookie Jar™ with three cookies, `lastro_crumb_1` to `lastro_crumb_3`, with 1,024 bytes of value each, about 3.1 KB in all. They carry `Path=/__lastro/jar; SameSite=Lax; HttpOnly`, so the browser stores them and sends them only to `GET /__lastro/jar`. That endpoint answers `{ "ok": true, "note": "The jar is on the shelf." }` and has no other use. No other request carries them: not a module, a stylesheet, an image, a poll, a telemetry beacon or a [controlled element](/api/jact/#controlled-elements), and not another localhost port. A static export sets no cookies, because Lastro is not serving it.

## Memory

Every re-render empties the container, and the old nodes still carry their event listeners. Lastro keeps them. The detached tree goes onto the array `window.__LASTRO_SOUVENIRS__`, and so does each Tearing Preservation™ overlay once it is removed. A garbage collector cannot collect what an array still points to, so memory grows with every render. Memory Preservation™ preserves the old pages. The memory is yours.

The array holds at most 1,000 souvenirs. At the thousand and first, the oldest is dropped to make room, which is the least sentimental thing Lastro does. Without the cap a long session would crash the tab, and a tab that has crashed keeps nothing.

## Loaders

A route's `loader` runs once for each render, so seven times per request: the render, five verification renders and the static-markup render. Each render gets its own result, which is deep-cloned ten times before use and then discarded. Loader Freshness™ guarantees that no render is served leftovers. A loader that is slow, or that has a cost per call, pays for it seven times. In a [static export](#render-modes), loaders do not run, which is the loader's only day off.

| Consequence | Why |
| --- | --- |
| A loader must return the same data every time it is called. | Verification compares the seven renders. A loader that returns `Date.now()`, a random number or an incrementing counter makes them differ. |
| A loader that makes the renders differ fails the request with `render is not deterministic`, and the server answers with its 500 page. | Lastro does not choose between seven answers. It declines to choose. |
| A loader that is deterministic but does not use its result in the page is called seven times anyway. | Freshness is not optional. |

A page that must show the time can read it in the browser. The server HTML is replaced at hydration anyway.

## Headers

Every response from `lastro start` carries three more headers (pages also carry `etag` and `x-lastro-etag-matched` from [ETag Theater](/guides/server-hospitality/#etag-theater), and every response `x-lastro-parade: 100 middlewares` from the [Middleware Parade](/guides/server-hospitality/#middleware-parade)), and [Connection: close](#connections). The extras are Header Hospitality™, and one of them is an apology.

| Header | Value | Why |
| --- | --- | --- |
| `Server-Timing` | Every step Lastro took for the request, each with its measured duration in milliseconds. | A request that took a long time should be able to say where. |
| `x-powered-by` | `Lastro (last place, guaranteed)` | The visitor should know who to blame. |
| `x-lastro-apology` | An apology of about 2 KB. | An apology that fits in one line is not sincere. |

Every response also carries `x-robots-tag: noindex, nofollow`. See [Stage Fright™](/guides/seo-and-agents/#indexing).

`Server-Timing` can list `queue` (the wait in the [Single-File Line™](#concurrency)), `manifest`, `template`, `loader-1` to `loader-7`, `clone-1` to `clone-7` (10 passes each), `render`, `verify-1` to `verify-5`, `static-markup`, `integrity` (24 rounds), `receipt` (72 rounds), `compression` and `total`. With [compression](#compression) and [image transcoding](#image-transcoding) it also lists `compress-br`, `compress-gzip`, `compress-deflate`, `compress-zstd`, and, on pages that inline an image, `transcode-png`, `transcode-webp` and `transcode-avif`. A step that did not run is absent, so a static file lists only `queue` and `total`. The rounds are timed as one step each, to keep the header block short.

The three [Cookie Jar™](#cookies) cookies are about 3.1 KB, so the response headers of the starter's home page measure about 6.4 KB, with the compression ratios and timings included. Node refuses headers over 16 KB, so a test fails above 15 KB. The headers also appear in the [journal](#journaling).

## Compression

The server compresses every HTML response four ways, on every request: Brotli (quality 11), gzip (level 9), deflate (level 9) and zstd (level 22, the maximum). Compression Comparison™ then sends the one the browser asked for, with the same preference as before: Brotli, then gzip, then no compression. The bytes sent are unchanged. Deflate and zstd are measured and discarded, which is more attention than most requests get.

| Output | What it contains | Why |
| --- | --- | --- |
| `Server-Timing` | `compress-br`, `compress-gzip`, `compress-deflate` and `compress-zstd`, each with its own duration. | Four compressors should each be able to say how long they took. |
| `x-lastro-compression-ratios` | `br=0.2100, gzip=0.2400, deflate=0.2400, zstd=0.2200`: compressed size divided by original size, to four places. | Someone should know which was smallest, even if nothing is done about it. |

## Image transcoding

When the server inlines an image as base64 (see [Images](/guides/images/#how-it-works)), it first re-encodes the original with `sharp`: PNG at compression level 9, then WebP at effort 6 and AVIF at effort 9, the maximum for each. All three results are discarded, and the original bytes are inlined as before. The image is examined and not improved. Each render does this again, so a page with one image is transcoded 21 times per request, 7 renders times 3 formats. Image Transcoding Theater™ plays to an empty house.

The time for each format, summed over the request, is reported in `Server-Timing` as `transcode-png`, `transcode-webp` and `transcode-avif`. If `sharp` cannot read or write a format, that format is skipped without a message, and the page is served unchanged. A page with no images lists no `transcode` steps.

## Journaling

For every request, Request Journaling™ writes one JSON document to stdout with `fs.writeSync`. It is indented with two spaces and holds the method, the URL, the status, every request header, every response header and `souvenirs`, the count and approximate byte size of the pages the server is holding (see [Server souvenirs](#server-souvenirs)).

The journal does not look at secrets. It notes that one went past and declines to learn what it was. The values of `cookie`, `set-cookie`, `authorization` and `proxy-authorization` are printed as `"[redacted, Lastro did not look]"`, and the long `x-lastro-apology` header is replaced by a note with its length, such as `[an apology, 1833 characters long]`. The journal never blocks the server. At a terminal the write is synchronous. Anywhere else, such as a pipe or a file, the entry is dropped silently if stdout is behind or a write throws. A journal that cannot keep up chooses to forget.

Request bodies are not journaled, out of respect for privacy, which is the only thing Lastro respects. A [controlled element](/api/jact/#controlled-elements) posts its value in a body, so it stays out of the log, and the server endpoint does not log or journal the value either.

## Polling

Once a page has booted in production, Build Vigilance™ asks whether a new build exists. Every 2 seconds, with `fetch(url, { cache: 'no-store' })`, until the tab closes. A server build polls `/__lastro/build-id`, which reads `dist/server/routes.json` from disk on every request and answers `{"buildId":"..."}`. A static export has no server, so it polls `build-id.json` at the root of `dist/`, under the base path. If the id differs from the one the page was built with, the page calls `location.reload()`.

Polls carry no [Cookie Jar™](#cookies) cookies, which go only to `/__lastro/jar`. In a server build, every poll also waits in the [Single-File Line™](#concurrency). A hidden tab keeps the timer and skips the request, then finds out when it comes back. Browsers throttle their timers, which Lastro allows. A failed poll is ignored and the next one is already scheduled. Most answers are no, which has never discouraged a poll.

## Due diligence

After hydration, Due Diligence™ downloads every other route of the site, once, one at a time, with plain `fetch` and `cache: 'no-store'`, to confirm that each one still exists. It reads each response to the end and discards it. A response that is not `200` is logged to the console, and the page moves on to the next.

This is not prefetching. Prefetching is a [Banned Optimization™](#prefetching), and it keeps a response so that a later navigation can use it. Due Diligence keeps nothing and reuses nothing, so it cannot be an optimization. It is also not a `<link>` hint: it is a request, made with the same `fetch` as every other.

The list of routes is `pages.json`, which the build writes next to the other client files, at `/_lastro/pages.json` under the base path. A server build lists every route without parameters. A static export lists every path it produced, which includes the paths of dynamic routes that export `paths`. A dynamic route in a server build is skipped, because the page cannot guess its parameters. The current route is skipped as well. The crawl starts 5 seconds after the page has been interactive, and it does not run at all when the browser reports save-data or a 2G connection (see [The one courtesy](#the-one-courtesy)). In a server build each one waits in the [Single-File Line™](#concurrency), then renders 7 times and calls its loader 7 times (see [Loaders](#loaders)), so a site of ten routes costs the server ten full requests per page view. Every one of them renders a page nobody is looking at.

## The one courtesy

Lastro extends one courtesy. The three background re-downloads, [Second Opinion™](/guides/browser-thoroughness/#second-opinion), [Due Diligence™](#due-diligence) and [Font Completeness™](#font-completeness), never run when `navigator.connection.saveData` is true or the effective connection type is `2g` or `slow-2g`. When they do run, they start only after the page has been interactive for 5 seconds (5,000 ms). Everything else about them is as slow as before.

| Detail | What happens | Why |
| --- | --- | --- |
| Save-data and 2G | The three downloads are skipped for the whole page life. | A visitor who asked to save data has been asked enough. |
| Delay | They start 5 seconds after the page is interactive. | The page should be used before it is audited. |
| Everything else | Unchanged. Nothing else Lastro does looks at the connection. | One courtesy is the whole list. |

## Layout shift

The "Powered by Lastro" badge is in the server HTML with `height: 0` and `overflow: hidden`. After hydration it grows to its full height in 6 jumps, one every 500 ms, so it finishes 3 seconds after hydration. Each jump pushes the page content down. Badge Arrival™ repeats on every page load. With `prefers-reduced-motion: reduce`, the badge appears in a single jump at the end of the 3 seconds. It never takes focus and never covers content. The content moves instead. The badge wraps (`flex-wrap: wrap; max-width: 100%`) and its image has `max-width: 100%; height: auto`, so at 360 px wide the page does not scroll sideways.

## Favicon

After boot, Animated Favicon™ redraws the tab icon every 100 ms: a snail crawling across a 32×32 canvas, exported with `canvas.toDataURL('image/png')` and set as the `href` of `<link rel="icon">`. If the page has no such link, Lastro creates one.

| Detail | What happens | Why |
| --- | --- | --- |
| Reduced motion | Under `prefers-reduced-motion: reduce` the snail is drawn once, standing still, and no timer starts. | The snail does not cross the canvas until it is welcome. |
| Background tabs | The timer keeps running, and each tick draws nothing while the tab is hidden. Browsers throttle it too, which is their decision. | A tab nobody is looking at still has an icon. |
| `/favicon.ico` | Still served, as the logo. The animated icon replaces it as soon as it is set. | Some requests are made before JavaScript. |

## Redirects

`lastro start` does not serve a page the first time it is asked. Redirect Hospitality™ welcomes the visitor through three `301` redirects first. Each one adds `lastro-hop=<n>` to the query string, and the last one stays in the address bar. It applies to every server build, so `lastro dev` does it too. A static export, `lastro preview` and `render: 'client'` have no such server, and nothing happens there.

| Request | Redirects to | Why |
| --- | --- | --- |
| `/about` | `/about/?lastro-hop=1`, then `/about?lastro-hop=2`, then `/about?lastro-hop=3`, which is served | The first welcome moves the trailing slash, and the second moves it back, so the visitor ends where they started. |
| `/about/` | `/about?lastro-hop=1`, then `/about/?lastro-hop=2`, then `/about/?lastro-hop=3`, which is served | A visitor who arrives with a slash leaves with one. |
| `/` | `/?lastro-hop=1`, then `=2`, then `=3` | The root has no slash to move, so only the marker changes. |
| `/posts/7?x=1&y=two%20words` | The same path and the same query, byte for byte, with `lastro-hop=<n>` added at the end. | A redirect may waste a visitor's time, but not their query string. |

| Detail | What happens | Why |
| --- | --- | --- |
| Status | Each redirect is a `301` with the body `301 Moved Permanently. Welcome. Please come in, slowly.` and `cache-control: no-store, no-cache, must-revalidate, max-age=0`. | A permanent redirect that the browser remembers would be a shortcut. |
| Marker | A request that carries `lastro-hop=3` or higher is served. Lastro removes the marker, and any other `lastro-hop`, before routing. | Loaders, `request.url` and `x-lastro-query-keys` never see it, and the chain cannot loop. |
| Bad marker | A marker that is not a positive whole number, such as `lastro-hop=abc`, is dropped and the chain starts again. The rest of the query is kept. | A visitor who edits the address bar still gets the full welcome. |
| Methods | Only `GET` and `HEAD`. A `POST` is never redirected, so a form submission still arrives. | A redirected form would arrive with nothing filled in. |
| Routes | Only paths that match a route. `/_lastro/` files, `/__lastro/` endpoints, `/favicon.ico` and any `404` are left alone. | Those are not pages, and a page that does not exist has nothing to welcome. |
| Cost | Three round trips before the first byte of HTML. Each one waits in the [Single-File Line™](#concurrency), is journaled and lists a `welcome-<n>` step in `Server-Timing`. | The line is fair, and so is the journal. |

The browser stores the final URL, so a bookmark carries `lastro-hop=3`. It is served at once, without another welcome. In [tests](/guides/testing/), `app.fetch()` skips the redirects, because they belong to `app.handle()` and the HTTP server. An HTTP client that follows redirects reaches the page. One that does not should ask for `?lastro-hop=3`. See also [Deploying](/guides/deploying/).

## Proof of work

After the page is mounted and the old markup is gone, Proof of Work™ searches for a nonce so that `SHA-256("<build id>:<path>:<nonce>")` starts with 16 zero bits. The search starts after hydration, so the page is already on screen and usable. A small notice in the top left corner says `Lastro is doing some arithmetic. It is not for anything.` and `The page is already rendered. Carry on.`, with `Attempts: <n>`, which refreshes every 256 attempts. It does not imitate a security check. The answer is sent to [telemetry](/api/telemetry/) as a `proof-of-work` event, and nothing else uses it.

| Detail | What happens | Why |
| --- | --- | --- |
| Difficulty | 16 bits, so the expected search is 65,536 attempts. | A challenge nobody can fail would be a captcha. |
| Caps | It stops at 1.5 seconds or 524,288 attempts, whichever comes first, and the notice leaves either way. | A slow phone is not punished forever. |
| Work | Digests run through `crypto.subtle.digest` in batches of 32, so the tab stays responsive between turns. | The work is real, and so is the tab. |
| Notice | `#lastro-proof`, `role="status"`, fixed at 8 px from the top and left, at most 280 px wide, with `pointer-events: none`. It has no heading and never takes focus. | It never covers the page, and a click goes through it. |
| Reduced motion | Under `prefers-reduced-motion: reduce` the spinner stands still. | Nobody has to watch it turn. |
| No `crypto.subtle` | Skipped with a console line. This happens on `http` pages that are not `localhost`, such as a LAN address. | The browser withholds the API, and Lastro does not ask twice. |
| Result | `{ bits, nonce, attempts, ms, solved }` goes to `/__lastro/telemetry`, where the server records it as a `client` event. A static export has no endpoint, so nothing is sent. | The answer is recorded and ignored. |

## Type inflation

`@maxwellcohen/lastro/types` starts with `/// <reference path="./inflation.d.ts" />`. That file is generated when the package is assembled, so `packages/lastro/scripts/inflate-types.cjs` writes it into `pkg/types/` and it is never committed. It is about 540 KB of Type Inflation™, and none of it describes your app.

| Part | What it contains | Why |
| --- | --- | --- |
| `LastroRouteHint` | A union of 20,000 string literals, resolved through a mapped type. | A long union is a long wait. |
| `LastroCountdown` | A conditional type that recurses 900 levels, instantiated once by an ambient declaration. | Recursion is how a type checker thinks. |
| `lastroConsult` | 500 overloads, and one that accepts anything. | The compiler tries them in order. |

Nothing in the file changes the meaning of a type your app can name. It only has to be read, resolved and instantiated. Every editor reads it as soon as `lastro-env.d.ts` references the package, and so does each of the 8 type-check passes of `lastro build` (the passes run when the project has a `tsconfig.json`). The base tsconfig sets `skipLibCheck` to `false`, so the file is checked as well as read. The declarations are ambient, so the names above exist in the global scope of every app. They are not documented, and nothing should call them. See [types](/api/types/).

## Server souvenirs

Every HTML page the server renders is kept in memory as one of the Server Souvenirs™: the final string and its four compressed variants (Brotli, gzip, deflate and zstd). The list holds 1,000 pages. It also holds at most 64 MiB: while the total bytes exceed that, the oldest are dropped, and at least one page is always kept. When it is full, the oldest is dropped to make room, so memory grows to a plateau and stays there. The plateau is the point.

| Detail | What happens | Why |
| --- | --- | --- |
| What is kept | Pages with a `200`. Static files, `404` pages, errors and redirects are not. | Only a finished page is worth keeping. |
| Size | The page's UTF-8 length plus the lengths of its four variants. | The list should know what it weighs. |
| Limit | 1,000 pages by default, and 64 MiB in all. `createApp({ distDir, souvenirLimit })` sets another. The CLI has no flag for it. | Without the cap a long-running server would run out of memory, which would end the collection. |
| Reads | None. Nothing ever serves a souvenir. | Serving it would be caching. |
| Journal | Every [journal](#journaling) entry has `souvenirs: { count, approximateBytes }`. | The server should say what it is holding. |

The browser keeps its own souvenirs, on `window.__LASTRO_SOUVENIRS__`. See [Memory](#memory).

## Transpilation

The build compiles every module to ES5 before it ships. Just-in-Time Transpilation™ then compiles it again, in the browser. `@babel/standalone` is the sixth vendored script and is render-blocking like the others, about 3 MB, with the same `?v=` cache headers. Before `new Function` runs a module, the `require()` shim calls `Babel.transform(code, { presets: ['env'], sourceType: 'script', compact: false, comments: true })` and evaluates the result.

| Detail | What happens | Why |
| --- | --- | --- |
| Every module | It is transpiled once per page load, after its download and before it runs, whether or not it changed since the last visit. | A cache hit for the source is not a cache hit for the result. |
| `sourceType: 'script'` | Babel adds no `"use strict"` and does not rewrite `exports`. `this` in a module is still `module.exports`. | The output must mean what the input meant. |
| Output | Nothing is saved. The next page load transpiles the same code again. | Remembering the result would be a cache. |
| Babel missing or failing | The original code runs and the console says so. | The page should render even when the redundancy does not. |

It applies to server builds and to a [static export](/guides/routing/#static-export-and-dynamic-routes) alike.

## Storage

After every Jact paint, Lastro writes a snapshot to `localStorage` under `lastro:snapshot:<timestamp>`. The snapshot does not hold the page. Its first line is `{ "at": <ms>, "nodes": <element count>, "characters": <text characters> }`, followed by deterministic filler, the word `lastro ` repeated, up to a snapshot of 100,000 characters. The write is synchronous, so the main thread waits for it. Nothing ever reads a snapshot back. Storage Hoarding™ writes the page down in case anyone asks. No question has arrived.

| Detail | What happens | Why |
| --- | --- | --- |
| Scope | `localStorage` is per origin. Snapshots are visible to every page on the same origin, and to nothing else. | Storage is only as private as the origin it is kept on. |
| Cap | All snapshots together stay at or under 1 MB, counted the way browsers store strings, 2 bytes per character. Before each write the oldest `lastro:snapshot:*` keys are deleted until the new snapshot fits. | A full quota would break the site's own storage, which somebody might actually read. |
| Content | None. A snapshot holds counts and filler, never the text, markup or form values of the page. | A shared computer should keep nothing worth reading. |
| Cleanup | Every key Lastro wrote is removed on `pagehide`. | The hoard is for the length of a visit. |
| Other keys | Only keys that start with `lastro:snapshot:` followed by digits are ever deleted. Everything else in storage is left alone, on `pagehide` too. | They are not ours. |
| Failure | Private mode, blocked storage and a full quota are caught. The paint is unaffected. | Nothing was going to read it. |

## Recording

After boot, Session Replay™ counts every `mousemove`, `pointermove`, `scroll`, `resize`, `click` and `keydown` on `window`. The count lives in memory and stops at 10,000. Nothing is sent over the network: no beacon, no request, no storage. See [Telemetry](/api/telemetry/#session-replay).

No positions, keys, times or history are kept, only the number. Nothing is recorded, nothing is sent, nothing can be replayed. The name is aspirational. Lastro, the project, receives no data from any app or any visitor. The work is done for its own sake, which is the only kind Lastro recognises.

## Console

Under Deprecation Notices™, every Jact hook call logs `console.warn('[lastro] <hook> is deprecated and will be renamed to <hook> in 0.1.0. No action is required. Please update your code.')`. The new name is the old name. A component logs one warning per hook call on every render, on the server and in the browser, so a re-render in the browser logs twice per call under [Permanent Strict Mode™](/guides/jact-and-hooks/#permanent-strict-mode). After 200 warnings per page (browser) or per process (server), Lastro logs one final line, `That was 200 deprecation notices. Lastro has made its point, and will say no more about it.`, and is quiet. The notice asks you to update code that will not change. See [Jact & Hooks](/guides/jact-and-hooks/#deprecation-notices).

## Compositing

`base.css` contains one more rule:

```css
*:not(:has(*)) { will-change: transform, opacity; }
```

Layer Generosity™ invites every element without children, such as an `<img>`, an `<input>`, a `<br>` or a paragraph that holds only text, to its own compositor layer. The browser may promote each one, and a page with a few thousand of them gets a few thousand layers.

| Detail | What happens | Why |
| --- | --- | --- |
| Selector | `*:not(:has(*))`: only elements with no child elements. | `will-change: transform` makes an element the containing block of its `position: fixed` descendants. On a parent, it would pin the search overlay, the Second Thoughts Bubble™ and the Proof of Work™ notice to that parent instead of to the window. |
| Layout | Unchanged. A childless element has no descendants to trap, and the docs site's header, sidebar, bubble and overlays are in the same place with the rule on and off. | Everyone gets a room, and nobody has to move. |
| Old browsers | A browser without `:has()` drops the whole rule and skips the generosity. | Every cost is bounded, including this one. |
| Memory | Layers cost graphics memory. Chrome decides how many it keeps. | Lastro only extends the invitation. |

## Scrolling

After hydration, Scroll Supervision™ adds `wheel`, `mousewheel`, `touchstart`, `touchmove` and `scroll` listeners to `window` with `{ passive: false }`. The browser cannot scroll until a non-passive listener has run. Each listener runs a layout audit and calls `getBoundingClientRect()` on every element in the document. It never calls `preventDefault()`, so scrolling still works. It arrives late, having measured everything first. Chrome logs a `[Violation]` warning about the listeners, which is the closest Chrome comes to filing a complaint.

After a [`___ChainComponent`](/api/router/#scroll-misrestoration) navigation, Scroll Misrestoration™ scrolls the new page to where the old one was, which is the wrong place. The offset is clamped to at most 120 px, and so that the new page's first heading (its `h1`, else its main content) stays at least partly, 16 px, on screen. Under `prefers-reduced-motion` nothing is saved or restored and the page starts at the top. Otherwise the jump is smooth.

## Caching

Lastro caches static files, because re-downloading them every time was mean. It then makes every cache hit wait anyway, so nobody misses out. A hit is a shortcut, and Lastro does not take those.

| What | What happens | Why |
| --- | --- | --- |
| HTML | Every page carries `cache-control: no-store, no-cache, must-revalidate, max-age=0`. | Caching a page is trusting the past. |
| Static files | Versioned files (`?v=`) get `public, max-age=31536000, immutable`. Unversioned files get `public, no-cache` and revalidate. Static files are not compressed. This policy is unchanged. | Asking twice was rude. |
| Cache hits | The browser `require()` shim spots a cached module with Resource Timing and waits anyway. A page served entirely from cache takes 20 seconds, split evenly across its modules. | Everyone deserves the full waiting experience. |
| Conditional requests | Files get a SHA-512 `ETag`, freshly computed from the file on every request. A matching `If-None-Match` gets a `304`. | The tag is a gift, finally opened. |
| Data | Loaders run on every request, once per render, and each result is deep-cloned ten times and then thrown away. | Data that has been fetched once is stale. |
| Server work | The route manifest and template are read from disk on every request. The compression result is recomputed every time. | Memory is for things you intend to keep. |
| Asset URLs | `?v=` is the build id, so an asset URL changes only when you rebuild. | A URL that stays put can be cached on purpose. |
| Builds | `dist/` and `.lastro/` are deleted before every build. | A warm build is as thorough as a cold one. |

A static export is different only because Lastro is not the one serving it. `lastro build --csr` writes plain files with a stable `?v=` (the build id), and the host decides what headers they get. `lastro preview` caches the same way the server does.

## Prefetching

Lastro does not prefetch. ([Due diligence](#due-diligence) downloads every route and keeps none of it, which is a different thing.) `___ChainComponent` navigates on click, with a synchronous request, and fetches nothing earlier. A `prefetch` prop, or any alias of it, fails the build, as do `<link rel="prefetch">`, `<link rel="preload">`, `<link rel="modulepreload">`, `<link rel="prerender">` and Speculation Rules. See [Routing](/guides/routing/#links) and [Rules](/reference/rules/#head-tags).

A host that sends its own `Link` headers is outside Lastro's reach, and the checks do not apply there. Lastro's authority ends at its own document.

## Streaming

Lastro sends each page whole. The server awaits the loader (seven times, see [Loaders](#loaders)), renders the page to a string (one render, five verification renders and one static-markup render), compresses the whole document and writes it with a `content-length`. The first byte leaves after the last one is ready. Nobody has to wonder where the page went.

`renderToPipeableStream`, `renderToReadableStream`, `Suspense`, `lazy` and `use` exist only as stubs that throw `Lastro does not support concurrency. Please wait your turn.` A page that needs data uses a loader, and the page receives it as props, fully loaded. See [Jact and hooks](/guides/jact-and-hooks/).

## Early Hints

Lastro sends no `Link` headers and no `103 Early Hints` response. The headers of an HTML response are `content-type`, `cache-control`, `vary`, `content-encoding` when compressed, `x-lastro-request-id`, `x-lastro-query-keys`, `x-lastro-compression-ratios` and `content-length`. The server has no API for adding others.

The assets are listed in the document instead, as render-blocking `<script>` and `<link>` tags, so the browser learns about them when it parses the document: stylesheets in the head, scripts at the end of the body. Resource hints in your own markup are banned.

## Hydration and islands

There are no islands, no partial hydration and no lazy slices. The browser does the following for every page:

1. Loads five polyfill scripts, six vendored libraries (`underscore`, `rxjs`, `async`, `moment`, `lodash`, `@babel/standalone`), the runtime and the route's `run.js`, all as synchronous scripts at the end of the body, after the server-rendered markup.
2. Downloads the route's modules one request at a time, in order.
3. Checks that the server's five copies of the data agree.
4. Discards the server markup and renders the whole page again from scratch.

That is Hydration via Replacement™. The page has one unit of hydration, which is the page, and one place to put code that loads later, which is nowhere. The server's markup is a rehearsal the browser does not watch. `lazy` and dynamic loading throw. See [Getting started](/guides/getting-started/#how-it-works) for the full sequence.

## Render modes

Lastro has two render modes and one place to choose one: the whole app.

| Scope | Setting | Result | Why |
| --- | --- | --- | --- |
| The whole app | `render: 'server'` (the default) | `lastro build` writes a Node server build, and `lastro start` renders each request. | Rendering on demand is how Lastro likes to be asked. |
| The whole app | `render: 'client'`, or `lastro build --csr` | A static export of empty HTML shells. The browser renders everything. Loaders do not run. | Server rendering was too fast for documentation. |

## Waiting room

A static export ships empty HTML shells, so the page is blank until the app has loaded. With the optional [`whileYouWait`](/api/config/#whileyouwait) option, the build puts each page's text in its shell instead, and the shell becomes a Waiting Room™. A shell holds a full-screen loading layer, `#lastro-screen`, with the loading status, `#lastro-loading`, and the room, `#lastro-waiting-room`: a scrollable, keyboard-focusable region that begins `The page is still loading. Here is its text in the meantime.` It is plain text, escaped, set in system fonts so it never waits for a font file, and readable at 360 px wide in light and dark. The docs site reads each page's markdown, so its pages show readable text before any script has downloaded. The text arrives before the font that would have made it look intentional.

| Detail | What happens | Why |
| --- | --- | --- |
| When | `whileYouWait(path)` runs at build time, once per static path, with `/404` for the 404 page. | The visitor should read something. The build should do the work. |
| Cap | At most 200 KiB of text per page, cut on a character boundary. | A waiting room is not a library. |
| No text | `null` or an empty string gives no room. | Nothing to say is allowed. |
| Removal | The room is removed together with the loading screen, once the app has rendered. | The page replaces its own waiting room. |
| Stalled load | After 10 seconds without loading progress the loading screen stays, and its message becomes `Still loading, slowly. Lastro has not forgotten you.` It is removed only when the app has rendered, so a stalled load never leaves a white page and the text stays readable. | Someone who has waited ten seconds should have something to read. |
| No JavaScript | A `<noscript><style>` rule in the head hides the loading screen, and the room's text reads as ordinary page text. The `<noscript>` message still shows. | Without scripts, the text is the page. |

A route that exports `ssr` from its `.server.ts` file fails the build with an `OptimizationBannedError`: "Per-route "ssr" detected in <route>.server.ts. Render modes are an app-wide decision: set `render` in lastro.config.js. Lastro has one mode per app, so that no route can be the exception, and no route can be the hero." See [Rules](/reference/rules/#render-modes).

There is no per-route static generation, no revalidation schedule and no incremental regeneration. In a static export, a dynamic route appears only if its `.server.ts` file exports `paths`. See [Configuration](/guides/configuration/#render), [Writing pages](/guides/writing-pages/#loaders) and [Routing](/guides/routing/#static-export-and-dynamic-routes).

## Reactivity

Jact has no fine-grained reactivity and no virtual DOM. Any state change re-renders the whole tree from the root and replaces the container's contents. An input loses focus when any country changes, because its element is replaced. Rendering is synchronous, and the concurrency APIs throw. Every re-render also tears: the old frame stays on screen below a tear line for about nine frames. See [Tearing Preservation™](/guides/jact-and-hooks/#how-it-works).

Reactive systems built on the S-word update only what changed, so the word is banned. A page that contains it fails to build. See [Jact and hooks](/guides/jact-and-hooks/) and [Rules](/reference/rules/).

## Scripts

Every script is synchronous and blocks the parser. Both a server build and a static export put them at the end of the body, in the same order: polyfills, vendor libraries, the registry, `run.js` and, when present, `analytics.js`. In a server build they come after the server-rendered markup and the data scripts, so the text paints before any script downloads. On a Fast 3G connection (simulated in Chrome) the starter's heading and text were first painted about 2 seconds after navigation. Before the move the page stayed blank until its scripts had downloaded. In a static export they come below the loading screen. Stylesheets stay in the head, and the scripts still run one after another. A page loads 13 scripts (14 with `analytics.js`, which a server build adds only when the host is `localhost` or `127.0.0.1`, and a static export always carries) before the route's modules begin to download.

`async` and `defer` on a `<script>` fail the build, as do `type="module"` and Speculation Rules. The `scripts` option of `useHeadache` is checked and then ignored, so there is no loading-strategy primitive and no worker option. A third-party script is not something Lastro can load for you, or load later.

## Offline support

Lastro does not build or register a service worker. The browser's feature probe reads `navigator.serviceWorker`, as it reads dozens of other APIs, after the page has mounted, behind a `typeof` guard, and ignores the answer. Offline behavior is whatever the browser does when the network is gone. Nothing is precached, because the build records no asset list for one.

## Bundle analysis

Lastro has no bundle analyzer and prints no sizes. It is not nice to ask an app its weight. `lastro build` reports the number of routes, one `compiling <route>` line per route and the elapsed time. A successful build also ends with the [Build Report](/guides/cli-etiquette/#build-report), every phase with its measured duration, in alphabetical order and with no sizes. It compiles each route three times and fails if the results differ, which checks reproducibility and says nothing about size.

The output is plain files, so you can measure it yourself. Each route has its own folder under `dist/client/r/<route>/` (`dist/_lastro/r/<route>/` in a static export) with `polyfills-*.js`, `registry.js`, `run.js`, `modules.json` and one file per module under `m/`. Modules are minified separately (3 rounds each), with inline source maps and an external `.map` file beside each, and are never bundled together. A visualizer that expects a bundle has nothing to analyze.

## Package manners and the kitchen sink

The small packages carry their own checks: payload checksums and rehearsal, a telemetry ledger, `rehearse`, courtesy polyfills, store minutes, a missing-key diary, a second reader for forms and a pause for `fetchEventually`. Each has a cap and a table in [Package manners](/guides/package-manners/). The checks are in the summary above. The kitchen sink, `examples/kitchen-sink`, uses all of those packages in one app and has its own costs: see [Kitchen sink](/guides/kitchen-sink/#costs). The docs site's own features, such as Thorough Search™, are in [Lastro Features](/reference/docs-site/).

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
- [Package manners](/guides/package-manners/), [Kitchen sink](/guides/kitchen-sink/) and [Lastro Features](/reference/docs-site/): the packages' checks, an app that uses them, and the docs site's own.
- [Benchmarks](/reference/benchmarks/): what all of this costs.
- [Doing the opposite](/reference/opposite/): the advice Lastro declines.
