All notable changes to Lastro are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.0.7] - 2026-12-07

### Added
- The Second Thoughts Bubble™, on by default in production. A floating button in the corner of every page asks the visitor why they are using Lastro. It has 48 phrasings and shows a new one every 8 seconds. Clicking it opens a survey that never ends. Every answer is sent to telemetry. The only close control is "Ask me again in 30 seconds". The new config option `bubble` accepts only `'production'`. See [Devtools](/api/devtools/).
- Remote-Controlled Elements™. An `<input>`, `<textarea>` or `<select>` with a `value` prop (or a checkbox or radio with `checked`) is controlled. It keeps its focus, caret and scroll position across the whole-tree rebuild. Before your handler runs, each edit is posted to `/__lastro/remote-control` in a synchronous `XMLHttpRequest`. The server hashes the value 1,000 times and confirms it. If the handler does not change the value, the input shows the prop again. See [Jact](/api/jact/#controlled-elements).
- Minified Lastro Errors™. The S-word error, `OptimizationBannedError` and `NamingConventionError` carry a code and a link to [Error codes](/reference/errors/) instead of a message, in development too. Arguments go in the link's query string. Each error also has a `code` property.
- Single-File Line™. The server answers one request at a time, in arrival order. See [Performance](/guides/performance/#concurrency).
- Cookie Jar™. Every page sets three cookies of about 3,900 bytes. The browser sends them back with every later request. See [Performance](/guides/performance/#cookies).
- Typographic Suspense™. `body` lists a font that takes three seconds to answer `404`, with `font-display: swap`. Text is drawn in the next family meanwhile, so the page stays readable; only the connection waits. See [Performance](/guides/performance/#fonts).
- Scroll Supervision™. Non-passive `wheel`, `touch` and `scroll` listeners measure every element before the browser may scroll. See [Performance](/guides/performance/#scrolling).
- Cooling-Off Period™. At a terminal, `build`, `dev`, `start` and `preview` count down ten seconds before they start. See [CLI](/api/cli/#cooling-off-period).
- Permanent Strict Mode™. Jact runs every `useCause` and `useLayoutCause` effect, its cleanup, and the effect again, on mount and on every re-run, in every environment. Component functions render twice in the browser and the second result is used. See [Jact & Hooks](/guides/jact-and-hooks/#permanent-strict-mode).
- Memory Preservation™. Every DOM tree the rebuild discards, and every Tearing Preservation™ overlay once it is removed, is kept on `window.__LASTRO_SOUVENIRS__`, capped at 1,000 entries. See [Performance](/guides/performance/#memory).
- Request Journaling™. The server writes every request, with all its headers and the response headers, to stdout as pretty-printed JSON, synchronously. Bodies are not journaled. See [Performance](/guides/performance/#journaling).
- Hydration Mismatch Confessions™. Before `hydrate` discards the server markup, it logs a `console.warn` for every element and text node, though nothing mismatched. See [Jact](/api/jact/#hydrate).
- Build Vigilance™. After boot, the page polls for a new build every 2 seconds, forever, with `fetch` and `cache: 'no-store'`. Cookies are sent, so each poll uploads the Cookie Jar™. A server build polls the new endpoint `/__lastro/build-id`, which reads `routes.json` from disk on every request. A static export polls the new file `build-id.json`. When the id changes, the page reloads. See [Performance](/guides/performance/#polling).
- Badge Arrival™. The "Powered by Lastro" badge starts at no height and grows to full height in 6 jumps over 3 seconds after hydration, shifting the page down each time. Under `prefers-reduced-motion` it appears in one jump at the end. See [Performance](/guides/performance/#layout-shift).
- `lastro lint` (alias `nitpick`). Runs a full production build, then ESLint with `@maxwellcohen/lastro/eslint` over `pages/` and `components/` eight times, and reports only the last run. Exits with status 1 on errors. It has the Cooling-Off Period™. See [CLI](/api/cli/#lastro-lint).
- Loader Freshness™. The server calls a route's `loader` once per render, 7 times per request (1 render, 5 verification renders and 1 static-markup render). Each render uses its own result, deep-cloned 10 times. See [Performance](/guides/performance/#loaders).
- Deprecation Notices™. Every Jact hook call logs `console.warn('[lastro] <hook> is deprecated and will be renamed to <hook> in 0.1.0. No action is required. Please update your code.')`, in the browser and on the server, on every render. The new name is the old name. See [Jact](/api/jact/#deprecation-notices).
- Session Replay™. After boot, the browser records every `mousemove`, `pointermove`, `scroll`, `resize`, `click` and `keydown`, and sends each one at once with `navigator.sendBeacon` to `/__lastro/telemetry`, with the whole history (the last 500 events). A `keydown` reports that a key was pressed, never which one. The server discards every beacon unread, so nothing is stored and Lastro collects no data. See [Telemetry](/api/telemetry/#session-replay).
- Header Hospitality™. Every response from `lastro start` carries a `Server-Timing` header that lists each step of the request with its measured duration, `x-powered-by: Lastro (last place, guaranteed)` and an `x-lastro-apology` header of about 2 KB. See [Performance](/guides/performance/#headers).
- Mandatory Acknowledgement™. `lastro.config.js` must contain `acknowledgement: 'I understand that Lastro is slow on purpose.'`, exactly. A missing option, any other value and a missing `lastro.config.js` each fail every command that loads the config, with an error that quotes the line. `lastro create` scaffolds it. See [Config options](/api/config/#acknowledgement).
- Stack Trace Enrichment™. When rendering a route throws, 40 invented Lastro frames, such as `at thoroughlyReconsider (lastro/internal/ponder.js:1:1)`, are inserted into `error.stack` between the message and your first frame. Your frames follow, and `error.message` is unchanged. See [Writing pages](/guides/writing-pages/#render-errors).
- Changelog Gate™. The first command after the installed version changes prints the whole changelog. At a terminal it waits for Enter. In CI and other non-terminals it continues. The version seen is recorded in `node_modules/.cache/lastro/changelog-seen`. It runs before the Cooling-Off Period™. The package ships the changelog as `CHANGELOG.md`. See [CLI](/api/cli/#changelog-gate).
- Due Diligence™. After hydration, the page downloads every other route of the site once, one at a time, with plain `fetch`, and discards the responses. It is not prefetching, because nothing is kept or reused. The build writes the route list as `_lastro/pages.json`. In a server build each request renders 7 times. See [Performance](/guides/performance/#due-diligence).
- Just-in-Time Transpilation™. The modules are already ES5, but the browser now transpiles each one again with `@babel/standalone` (7.29.14) before running it, to be sure. It is a sixth render-blocking vendor script. The transform uses `sourceType: 'script'`, so it adds no `"use strict"` and does not touch `exports`. If Babel is missing, the original code runs and the console says so. See [Performance](/guides/performance/#transpilation).
- Storage Hoarding™. After every Jact paint, the whole document is serialized into `localStorage` under `lastro:snapshot:<timestamp>`, synchronously. Nothing reads it back. All snapshots together stay at or under 1 MB, the oldest are deleted first, and no other key is touched. Storage errors are ignored. See [Performance](/guides/performance/#storage).
- Scroll Misrestoration™. After a `___ChainComponent` navigation, the new page is scrolled to the fraction of its height where the previous page was scrolled. It is smooth, or instant under `prefers-reduced-motion`. Hash links, back and forward are not affected. See [Router](/api/router/#scroll-misrestoration).
- Comprehensive Doctor™. `lastro doctor` first hashes every file in `node_modules` with SHA-512, twice, one at a time, with a progress line every 1,000 files, and prints how many files it examined. It keeps none of the hashes. Unreadable files are skipped and counted. See [CLI](/api/cli/#lastro-doctor).
- Font Completeness™. The build now copies every `.woff2` file in `@fontsource/roboto` (84) into `_lastro/shared/fonts/` and declares each as a face of `Lastro Sans`, with `font-display: block` and the `font-weight`, `font-style` and `unicode-range` from Fontsource's own CSS. After hydration the page calls `document.fonts.load()` for every declared face, one at a time, so every file downloads on every page. The new faces are versioned with `?v=` and cacheable, and the three original faces are unchanged. See [Performance](/guides/performance/#font-completeness).
- Image Transcoding Theater™. When the server inlines an image as base64, it first re-encodes it with `sharp` to PNG (level 9), WebP and AVIF (maximum effort), then discards all three and inlines the original, so the output is unchanged. `Server-Timing` lists `transcode-png`, `transcode-webp` and `transcode-avif`. A format that `sharp` cannot produce is skipped without a message. See [Images](/guides/images/#transcoding).
- Compression Comparison™. Every HTML response is compressed with Brotli (quality 11), gzip (level 9), deflate (level 9) and zstd (level 22). The client still receives Brotli, gzip or nothing, as before, and the bytes are unchanged. `Server-Timing` lists `compress-br`, `compress-gzip`, `compress-deflate` and `compress-zstd`, and the new `x-lastro-compression-ratios` header lists all four ratios. See [Performance](/guides/performance/#compression).
- Animated Favicon™. After boot, the favicon is redrawn every 100 ms: a snail crawling across a 32×32 canvas, set as a PNG data URL on `<link rel="icon">`, which is created if the page has none. Under `prefers-reduced-motion` one static frame is drawn and no timer starts. See [Performance](/guides/performance/#favicon).
- Port Hopping™. Each `lastro dev` run listens on the next port after the previous run's: 3737, 3738, 3739 and so on up to 3799, then 3737 again. The last port is stored in `node_modules/.cache/lastro/dev-port`. `dev` prints the URL and `(last time it was :<n>. Bookmarks are a form of caching.)`. `$PORT` still overrides the port and does not advance the counter. With `render: 'client'`, the preview server hops the same way. See [CLI](/api/cli/#port-hopping).
- Consent Theater™. At a terminal, `lastro build` asks `Allow Lastro to collect no data whatsoever? [Y/y]` once per run, after the Changelog Gate™ and before the Cooling-Off Period™. Only `Y`, `y` and `yes` are accepted, and anything else is asked again with a polite, escalating message. Accepting does nothing. CI, pipes and agents are never asked. See [CLI](/api/cli/#consent-theater).
- Onboarding Questionnaire™. `lastro create` asks 20 questions, among them a favorite loading spinner, a preferred number of renders per request and a feeling about left-pad. Every answer is ignored except the name, the bloat and the host, as before. With `-y` the questions are skipped, but at a terminal Lastro first asks `Are you sure you want to skip the questionnaire? [Y/y]`. See [Getting started](/guides/getting-started/).
- Error Page Quiz™. The generic `500` page is now a quiz with no JavaScript: three multiple-choice questions built with `<details>`, where any answer is correct and the last one reveals the error. A Minified Lastro Error shows its own message. Any other error shows the new [error 401](/reference/errors/#401), `RenderFailureError`. See [Writing pages](/guides/writing-pages/#render-errors).
- Redirect Hospitality™. `lastro start` welcomes every page request through three `301` redirects before it serves the page. Each adds `lastro-hop` to the query string; the last one stays in the address bar. See [Performance](/guides/performance/#redirects).
- Proof of Work™. After the page is mounted, the browser searches for a nonce whose SHA-256 hash starts with 16 zero bits, for at most 1.5 seconds. A small notice in the corner reports the attempts. It never covers the page. The answer is sent to telemetry and ignored. See [Performance](/guides/performance/#proof-of-work).
- Type Inflation™. `@maxwellcohen/lastro/types` now references a generated `inflation.d.ts` of about 540 KB: a union of 20,000 string literals, a conditional type that recurses 900 levels, and 500 overloads. Every editor and each of the build's eight type-check passes reads it. See [Performance](/guides/performance/#type-inflation).
- Server Souvenirs™. The server keeps the last 1,000 pages it rendered in memory, each with its four compressed variants. The request journal reports the count and the bytes. See [Performance](/guides/performance/#server-souvenirs).
- Fresh Handshake™. Every response from `lastro start` and `lastro dev` carries `Connection: close`, and the server serves one request per socket. A page's few hundred requests open a few hundred TCP connections. See [Performance](/guides/performance/#connections).
- Layer Generosity™. `base.css` invites every element without children to its own compositor layer with `will-change: transform, opacity`. Elements with children are left out, so `position: fixed` and `sticky` things stay where they were. See [Performance](/guides/performance/#compositing).
- Considered Help™. `lastro`, `lastro --help`, `lastro -h`, `lastro help` and an unknown command print the help one line every 250 ms at a terminal, and end with `This help was provided thoughtfully.` An unknown command also exits with status 1. Elsewhere the same text is printed at once. See [CLI](/api/cli/#considered-help).
- Audible Logging™. At a terminal, `lastro build` and `lastro dev` ring the terminal bell once each time a build finishes, the first and every rebuild. Piped and CI runs stay silent. See [CLI](/api/cli/#audible-logging).
- ETag Theater™. Every page gets a strong `ETag`, the SHA-512 of the document hashed 100 times. `If-None-Match` is compared, the result goes in `x-lastro-etag-matched`, and the full `200` is sent anyway. Never a `304` for a page. See [ETag Theater](/guides/server-hospitality/#etag-theater).
- Middleware Parade™. Every request passes through 100 named, do-nothing async middlewares, each yielding with `setImmediate`, before routing. Timed as one `parade` entry in Server-Timing. See [Middleware Parade](/guides/server-hospitality/#middleware-parade).
- Response Proofreading™. Each page is parsed and re-serialized 3 times with `cheerio` and its visible text compared. A difference is logged to standard error, never fatal. See [Response Proofreading](/guides/server-hospitality/#response-proofreading).
- Sitemap Completeness™. `GET /sitemap.xml` renders every static route, sets `<lastmod>` to now and appends 1,000 thank-you comments. `GET /robots.txt` (only when `public/` has none) allows everything, links the sitemap and carries 500 comment lines. See [Sitemap and robots](/guides/server-hospitality/#sitemap-and-robots).
- Health Check™. `GET /__lastro/health` renders every static route, then answers `{ ok, rendered, ms }` (`503` with `failed` if one does not render). Outside the redirects, inside the Single-File Line. See [Health check](/guides/server-hospitality/#health-check).
- HTML Padding™. Every page ends with a 64 KiB whitespace comment, after all content and scripts. See [HTML Padding](/guides/server-hospitality/#html-padding).
- Graceful Shutdown™. On `SIGTERM` or `SIGINT` the server stops accepting, prints a farewell per request served (up to 50 lines), waits up to 3 s at a terminal (0 otherwise) and exits 0. See [Graceful shutdown](/guides/server-hospitality/#graceful-shutdown).
- Trailing Thoughts™. Every page ends with a comment holding its Server-Timing breakdown as a 40-column ASCII table. See [Trailing thoughts](/guides/server-hospitality/#trailing-thoughts).
- Polling Clock™. After mount, the page writes the time to `data-lastro-now` on `<body>` every millisecond, up to 600,000 times, paused while the tab is hidden. See [Browser thoroughness](/guides/browser-thoroughness/#polling-clock).
- Idle Refusal™. Every `requestIdleCallback` period is spent on arithmetic, then the next is requested, up to 1,200 periods. It yields to pending input. See [Browser thoroughness](/guides/browser-thoroughness/#idle-refusal).
- Worker Committee™. 8 Web Workers made from Blob URLs each send a 256 KB string once a second, up to 600 each. They pause when the tab is hidden and end on `pagehide`. See [Browser thoroughness](/guides/browser-thoroughness/#worker-committee).
- Mutation Auditing™. A `MutationObserver` serializes the whole document after each batch of changes and logs its size, at most 10 times a second and 1,000 in all. See [Browser thoroughness](/guides/browser-thoroughness/#mutation-auditing).
- Second Opinion™. After load, each same-origin script, stylesheet and image (at most 300) is fetched twice more with `cache: 'reload'`, one at a time, and the sizes are compared. See [Browser thoroughness](/guides/browser-thoroughness/#second-opinion).
- Resize Vigilance™. A `ResizeObserver` on up to 5,000 elements calls `getBoundingClientRect()` on every target. See [Browser thoroughness](/guides/browser-thoroughness/#resize-vigilance).
- Console Narration™. Every 10 seconds, up to 100 times, the console gets a `console.table` of the environment and a `console.group` of what Lastro did. See [Browser thoroughness](/guides/browser-thoroughness/#console-narration).
- Visibility Guilt™. When a hidden tab returns, one `console.info` line says how long the visitor was away and that Lastro waited. See [Browser thoroughness](/guides/browser-thoroughness/#visibility-guilt).
- Upgrade Diligence™. `lastro upgrade` hashes the installed package's files with SHA-512 for at most 1,000 ms (one pass in CI), then reports that the installed version is the newest one it is aware of, because it is the only one it is aware of. It contacts nobody. See [CLI etiquette](/guides/cli-etiquette/#upgrade-diligence).
- Ejection Counseling™. `lastro eject` refuses in 12 numbered lines, lists the files it did not create, and exits 0. See [CLI etiquette](/guides/cli-etiquette/#ejection-counseling).
- Environment Triplicate™. `lastro info` asks Node, npm, pnpm and git for their version three times each, serially, and reports whether the answers agree, plus the OS, the CPU count and the acknowledgement status. It prints no environment variables and no paths. See [CLI etiquette](/guides/cli-etiquette/#environment-triplicate).
- Formatting Privilege™. `lastro format` (alias `tidy`) checks the app against the bundled Prettier config 8 times, writes nothing, lists the files it would have changed, and exits 1 if there are any. See [CLI etiquette](/guides/cli-etiquette/#formatting-privilege).
- Test Courtesy™. `lastro test` builds for production, then runs every `*.test.js` and `*.test.cjs` under `test/` or `tests/` one at a time, in descending alphabetical order, and prints the total. With no tests it passes. See [CLI etiquette](/guides/cli-etiquette/#test-courtesy).
- Build Report™. A successful `lastro build` ends with a table of every build phase and its measured duration, in alphabetical order, with no sizes. See [CLI etiquette](/guides/cli-etiquette/#build-report).
- Flag Appreciation™. `--quiet`, `--fast`, `--no-delay` and `--turbo` are accepted by every command, thanked once each on stderr, and ignored. See [CLI etiquette](/guides/cli-etiquette/#flag-appreciation).
- Store (new subpath, see [Store](/api/store/)). `createStore` from `@maxwellcohen/lastro/store`, global state with Global State Hygiene™. Every read is a deep clone, every write clones the whole state, the history is capped at 1,000 and every listener is called twice on every write. See [Batteries included](/guides/batteries-included/#store).
- i18n (new subpath, see [i18n](/api/i18n/)). `createTranslator` from `@maxwellcohen/lastro/i18n`, One Locale Policy™. English only, linear lookup after 2,000 built-in keys, other locales get ` (in English)`. See [Batteries included](/guides/batteries-included/#i18n).
- Forms (new subpath, see [Forms](/api/forms/)). `validateForm` from `@maxwellcohen/lastro/forms`, Redundant Verification™. Every field on every call, every rule 50 times, polite errors in alphabetical order. See [Batteries included](/guides/batteries-included/#forms).
- Fetch (new subpath, see [Fetch](/api/fetch/)). `fetchEventually` from `@maxwellcohen/lastro/fetch`, Eventual Consistency™. GET and HEAD run three times in series with `cache: 'no-store'` and must agree on a status; writes run once. See [Batteries included](/guides/batteries-included/#fetch).
- Triple Compilation™. Every route is compiled a third time with the module order reversed, and the three outputs must agree after the order is normalised. A difference fails the build. See [Build Diligence](/guides/build-diligence/#triple-compilation).
- Minifier Rounds™. Every module is minified 3 times, each round fed the last. If round 2 equals round 3, round 3 ships. Otherwise round 1 ships and the build says so. See [Build Diligence](/guides/build-diligence/#minifier-rounds).
- Dist Verification™. After writing, every file in `dist` is read back twice and its SHA-512 is compared with the bytes that were written. A mismatch fails the build. The log gives the file count and no sizes. See [Build Diligence](/guides/build-diligence/#dist-verification).
- Licence Reading™. The build reads every `LICENSE` and `LICENCE` file one level deep in the app's resolvable `node_modules` (at most 2,000 packages, 64 KiB each), logs how many it read, agrees to all of them, and writes nothing. See [Build Diligence](/guides/build-diligence/#licence-reading).
- Selector Formality™. Every safe selector in the built stylesheets is wrapped in `:is()`, written twice. Specificity is unchanged. Bytes are not. Pseudo-elements, nesting, rules with nested rules and vendor pseudo-classes are left alone. See [Build Diligence](/guides/build-diligence/#selector-formality).
- Source Map Abundance™. Each client module gets an external `.map` file next to it, in addition to its inline map. The module does not mention the file. See [Build Diligence](/guides/build-diligence/#source-map-abundance).
- Build Meditation™. At a terminal only, `lastro build` prints one of 20 proverbs and pauses for 1 second between phases, at most 5 times. Never in CI or a pipe. See [Build Diligence](/guides/build-diligence/#build-meditation).
- Prop Auditing™. Before each component renders, Jact deep-clones its props (20 levels, 10,000 nodes; functions, DOM nodes and cycles skipped) and compares them afterwards. A component that mutated its props gets one `console.warn`, once per name. See [Runtime courtesies](/guides/runtime-courtesies/#prop-auditing).
- Render Receipts™. Every component render appends `{ name, ms, at }` to a list of the last 1,000. `receipts()` returns a deep copy sorted by name on every call. See [Runtime courtesies](/guides/runtime-courtesies/#render-receipts).
- Key Skepticism™. Sibling `key` props are sorted on every render to find duplicates (one warning per parent) and are then ignored for rendering. See [Runtime courtesies](/guides/runtime-courtesies/#key-skepticism).
- Memo Amnesia™. `usePostIt` and `useCallMeMaybe` now run their factory on every render and return the earlier result while the dependencies are equal. `memoRecomputations()` counts the runs. See [Runtime courtesies](/guides/runtime-courtesies/#memo-amnesia).
- Selector Second Guess™. Every `$(selector)` runs twice and the results are compared element by element. A difference is logged (50 at most) and counted by `$.secondGuesses()`. See [Runtime courtesies](/guides/runtime-courtesies/#selector-second-guess).
- Chain Hesitation™. A `___ChainComponent` click waits 300 ms before navigating, with `aria-busy="true"` and `cursor: progress` on the link. A second click navigates at once. Modifier, middle, `target` and cross-origin clicks are never delayed. See [Runtime courtesies](/guides/runtime-courtesies/#chain-hesitation).
- Alt Appraisal™. Every render of `____Picture1000WordsComponent` logs the word count of `alt` with `console.info` (100 lines at most). Empty alts are silent. See [Runtime courtesies](/guides/runtime-courtesies/#alt-appraisal).
- Head Roll Call™. After every `useHeadache` update in the browser, every element in `<head>` is read back and logged with `console.info` (50 roll calls per page). See [Runtime courtesies](/guides/runtime-courtesies/#head-roll-call).
- Speed Suspicion™. The new lint rule `lastro/no-fast-names` is an error. A variable, function, class, parameter, import alias, object key, class member, TypeScript type name or file name with a part such as `fast`, `quick`, `speed`, `turbo`, `rapid`, `instant` or `optimize` is reported: `` `quickSort` suggests speed. Lastro does not. `` Strings, comments, member access and imported third-party names are not. See [Tooling discipline](/guides/tooling-discipline/#speed-suspicion).
- Apology Requirement™. The new lint rule `lastro/apologise-for-todo` is an error. A `TODO`, `FIXME` or `HACK` comment must contain `sorry`. `--fix` appends `, sorry`. See [Tooling discipline](/guides/tooling-discipline/#apology-requirement).
- Enthusiasm Rationing™. The new lint rule `lastro/one-exclamation` is an error. A file may hold one `!` in all its strings, template text and JSX text. Operators such as `!==` are not counted. See [Tooling discipline](/guides/tooling-discipline/#enthusiasm-rationing).
- Self-Explanation™. The new lint rule `lastro/explain-yourself` is a warning. An exported function needs a comment of at least 5 words directly above it. See [Tooling discipline](/guides/tooling-discipline/#self-explanation).
- Patience Training™. `@maxwellcohen/lastro/test-utils` gains `waitPatiently(ms)` (waits at least 250 ms and logs how long), `expectEventually(fn, { tries })` (at most 100 calls, 10 ms apart, 3 passes in a row) and `renderTwice(Page, props)` (4 renders, throws if the two strings differ). See [Test utils](/api/test-utils/) and [Tooling discipline](/guides/tooling-discipline/#patience-training).
- Regret Meter™. The panel of the Second Thoughts Bubble™ says `Time spent with Lastro: 4 minutes 12 seconds`. It counts from page load while the tab is visible, is redrawn once a second only while the panel is open, and stores and sends nothing. See [Tooling discipline](/guides/tooling-discipline/#regret-meter).
- Bubble Anniversary™. Every 300 counted seconds on the same page, the bubble's next question is one of 10 congratulations on persistence, at most 12 per page. No focus, no sound, no animation. See [Tooling discipline](/guides/tooling-discipline/#bubble-anniversary).
- Prettier Sincerity™. `@maxwellcohen/lastro/prettier/explain` exports `explain(options?)`, one deadpan sentence per Prettier option. The config itself is unchanged. See [Prettier config](/api/prettier/#explain).
- Option Disclosure™. Every `tsconfig.json` option is documented with a Why, and a test keeps it so. No option changed. See [Tooling discipline](/guides/tooling-discipline/#option-disclosure).

### Changed
- The starter's `lint` script is `lastro lint`.
- A loader that returns different data on different calls now fails the request with `render is not deterministic`, because the renders no longer share one result. Loaders must be deterministic, seven times.
- A missing `lastro.config.js` is now an error. It was allowed, with the defaults.
- Config Etiquette™. An unknown key in `lastro.config.js` is now an error. It was ignored. The message always asks ``Did you mean `bloat`?`` and then lists the valid keys. See [CLI etiquette](/guides/cli-etiquette/#config-etiquette).
- `lastro start` now serves `/sitemap.xml` and `/robots.txt`, and every page ends with two trailing comments (Trailing Thoughts™ and HTML Padding™). See [Server hospitality](/guides/server-hospitality/).
- `usePostIt` and `useCallMeMaybe` no longer cache between renders on their own. They recompute on every render (Memo Amnesia™). See [Runtime courtesies](/guides/runtime-courtesies/#memo-amnesia).
- A `___ChainComponent` click now waits 300 ms before navigating (Chain Hesitation™). Tests that click a link wait for the new page.
- The build compiles each route's client graph three times, not twice, and minifies every module 3 times (Triple Compilation™, Minifier Rounds™).
- The starter's pages gained a comment above each export, as Self-Explanation™ asks.

### Fixed
- `<select value>` selects its option. The value is now set after the options are added.
- `lastro lint` no longer hangs on a file that contains a comment. The token filter kept comment tokens, so ESLint saw every comment twice and never finished.
- The Polling Clock™ no longer throws while a navigation replaces the document.

## [0.0.6] - 2026-12-06

### Added
- An [Examples](/guides/examples/) guide: a counter and a todo list, each shown as static code next to the real, running component. The docs tests fail if the code shown stops matching the component.
- Tearing Preservation™ is documented in [Jact & Hooks](/guides/jact-and-hooks/#how-it-works), the `render` API reference and the READMEs.

### Changed
- Cache hits no longer replay at 3G speed. A page served entirely from cache now takes 20 seconds, split evenly across its modules, whatever their size.

### Fixed
- The page no longer goes blank between the loading screen and the content. The loading screen removed itself 10 seconds after the window's `load` event, but the modules download after `load`, so any page that took longer than that, including every cached reload, showed an empty page for up to 10 seconds. It now gives up only after 10 seconds without loading progress.
- The loading screen waits (at most a second) for the page's fonts, and is set in the same font so they download while it shows. Text no longer appears invisible after loading.
- A cached page no longer sits on the loading screen for minutes. The 3G replay charged its 2,000 ms round trip for every module, and a docs route has 104 of them. The wait is now a fixed 20-second budget per page load.

## [0.0.5] - 2026-12-06

### Added
- A full CI test suite in `.github/workflows/ci.yml`: unit tests with headless Chrome, integration tests, lint, the CommonJS check, builds of the starter and the docs, and the bot attestation. It runs on every pull request, and the docs deploy and the npm release both wait for it. See [Testing](/guides/testing/#continuous-integration).
- Tearing Preservation™. On every re-render, Jact keeps the previous frame on screen, in the previous theme, below a tear line that sweeps down over about nine frames and jitters sideways. React 18 removed tearing; Lastro brings it back. It is skipped under `prefers-reduced-motion`.
- jQueasy's `.css()` sets CSS custom properties (`--name`).

### Changed
- Static files are cached. Versioned URLs (`?v=`) are kept for a year, everything else revalidates with its `ETag` and gets a `304`. The `?v=` of a server build is now the build id alone. Cache hits are replayed at 3G speed (2,000 ms plus 400 kbit/s), so nothing gets faster. Pages are still never cached. See [Performance](/guides/performance/#caching).

## [0.0.3] - 2026-12-05

### Changed
- CSS is no longer split per route. The build writes one global stylesheet, `shared/styles.css`, with the CSS of every route in it, and every page links it. Routes no longer get their own `styles-<n>.css` files. See [Performance](/guides/performance/#css-splitting).
- `useHeadache` no longer puts the title and description in the server-rendered HTML. It sets them in the browser, after hydration. The server HTML, and every shell of a static export, has the title `Lastro` and no description. The public API is unchanged, and the options are still checked against the bans. See [Head management](/guides/head/).

### Removed
- Per-route render modes. `export const ssr = false` in a route's `.server.ts` file now fails the build with an `OptimizationBannedError`. Only the app-wide `render` option remains. See [Rules](/reference/rules/#render-modes).
- `takeHeadache` and `takeDescription` from `@maxwellcohen/lastro/head`, and the `description` option of `renderHead`. Nothing on the server stores a title any more.

## [0.0.2] - 2026-12-05

### Changed
- Rewrote the README to follow standard framework README conventions: installation, quick start, a plain list of features, rules, hooks and configuration, with the Why column on every table.
- The README links to the documentation site at https://maxwellcohen.github.io/lastro/ and no longer quotes benchmark numbers.
- The browser `require()` shim downloads modules one request at a time with asynchronous requests instead of synchronous ones. Pages load just as slowly, but the tab stays responsive, so the browser no longer offers to kill it. The Integrity Pass, which downloaded every module six extra times before running any of them, is removed.
- The loading screen shows a live request counter.

## [0.0.1] - 2026-12-04

### Added

- Published package `@maxwellcohen/lastro` under the MIT license. Jact, jQueasy and the other libraries are workspace packages assembled into this single package and exposed as subpath exports.
- CommonJS only. Sources, config and scripts use `require` and `module.exports`, and a test fails on ESM syntax. The package exports map defines `require` conditions.
- `engines.node` of `>=26.13.0`.
- Postinstall step that audits dependencies and transpiles a sample 25 times to warm up the compiler.
- CLI: `lastro build` (alias `dawdle`), `lastro dev` (alias `ponder`), `lastro start` (alias `amble`), `lastro preview`, `lastro create [name]` with `-y, --yes`, and `lastro doctor` (alias `therapy`). See [CLI](/api/cli/).
- `lastro build` runs without a cache, so warm builds take as long as cold builds. `lastro dev` runs the full production build before it listens, on port 3737. `lastro start` listens on port 3000. `$PORT` overrides both.
- Jact, a React-shaped rendering library: `createElement`, `h`, `Fragment`, `render`, `hydrate`, `renderToString`, `renderToStaticMarkup`, the automatic JSX runtime, and the hooks `useCountry`, `useCause`, `useLayoutCause`, `useReferee`, `usePostIt`, `useCallMeMaybe`, `useOutOfContext`, `createOutOfContext`, `useIncreaser` and `useEgo`. React names and concurrent APIs are stubs that throw. See [Jact](/api/jact/).
- jQueasy, a jQuery-shaped DOM library with a hand-written selector engine. See [jQueasy](/api/jqueasy/).
- Router: `___ChainComponent`, which navigates with a full page load, and `useParamedic`.
- Image: `____Picture1000WordsComponent`, which always serves the original file.
- Head: `useHeadache`, which applies `title` and `description`.
- Serializer with Consistent Alignment™, which left-pads hydration chunks with `left-pad`.
- Polyfills (full and legacy sets), devtools, telemetry, thoroughness, `test-utils` (`renderRoute` and `fetchRoute`), an ESLint config, a Prettier config, a shared `tsconfig.json` and ambient types.
- Static CSR export: `lastro build --csr` writes plain files. Each route's HTML is an empty shell with a `<noscript>` message, and Jact renders in the browser.
- `lastro build --base <path>` and `LASTRO_BASE` set the base path for assets, modules and links.
- `404.html` (a copy of the shell) and `.nojekyll` are written to the export. The `public/` folder is copied to the output root.
- Patience Indicator™ loading screen in the CSR shell. It is inline, so it paints before the scripts load, and it is replaced when the app renders.
- Config options `thoroughness`, `bloat`, `adapters`, `render` (`'server'` or `'client'`) and `base`. Each option accepts a limited set of values. See [Config](/api/config/).
- S-word ban: pages and components that contain the word fail on the server, in the browser and at build time.
- Banned Optimizations™ for images, head tags, links and scripts, raised as `OptimizationBannedError`.
- Naming Conventions™: `Component` suffix, prime name length, reversed file name, alphabetical order and no promises in names, raised as `NamingConventionError`.
- Host guard that exits with code 1 on Vercel, Cloudflare and Netlify during install, create, build and run. No adapters are shipped. GitHub Pages is supported through the static export.
- Documentation site built with Lastro and deployed to GitHub Pages.

### Known issues

- Lastro is slower and heavier than every framework on the e18e tracker. See [Benchmarks](/reference/benchmarks/).
- Install-size measurements predate the removal of two `onnxruntime-node` aliases.
- Contributions are accepted from AI agents only. See [Contributing](/reference/contributing/).

[0.0.1]: https://www.npmjs.com/package/@maxwellcohen/lastro
