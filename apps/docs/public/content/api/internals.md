Tracing a rejected JSX tag? In Node, `checkElement('img', { loading: 'lazy' })` reproduces the error without building a page. Check the tag table below for the offending prop. You can now get rejected from the comfort of your own REPL.

```js
const { checkElement } = require('@maxwellcohen/lastro/bans')
const naming = require('@maxwellcohen/lastro/naming')
const n = require('@maxwellcohen/lastro/natives')
```

The modules behind the bans, the naming rules, the natives layer, the browser runtime and the binary. They are exported because other packages in the monorepo share them, and because the ESLint config has to enforce what the build enforces. They are CommonJS. Their signatures can change in any release, including the one you are installing.

## `@maxwellcohen/lastro/bans`

The checks behind [Rules](/reference/rules/). Each check throws `OptimizationBannedError` with the message for the first banned item it finds, then stops. One ban per build, so each fix earns its own build. `lastro build` runs them over the JSX in your source, and the components and `useHeadache` run them over their props and options.

```js
// scripts/bans.js
const { checkElement } = require('@maxwellcohen/lastro/bans')

try {
  checkElement('img', { src: '/cat.png', loading: 'lazy' })
} catch (error) {
  console.log(error.name, error.message)
}
```

```text
OptimizationBannedError loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.
```

| Export | Signature | Checks | Why |
| --- | --- | --- | --- |
| `OptimizationBannedError` | `class extends Error` | Its `name` is `OptimizationBannedError`. | Lastro takes its optimizations seriously, so it banned them with a proper class. |
| `checkPicture` | `(props: object) => void` | The props of [`____Picture1000WordsComponent`](/api/image/). See that page for the list and messages. | A picture is worth a thousand words, and the check has opinions on all of them. |
| `checkChain` | `(props: object) => void` | The props of [`___ChainComponent`](/api/router/). Rejects prefetch props. | A chain is only as strong as its refusal to prefetch. |
| `checkHead` | `(options: object) => void` | The options of [`useHeadache`](/api/head/). Non-object arguments pass. | Hand it a string and the examination is over. |
| `checkElement` | `(tag: string, props?: object) => void` | Raw JSX elements: `img`, `link`, `script`, `picture` and `source`. | Even a raw tag gets a background check. |

`checkElement` rules:

| Element | Rejected | Message | Why |
| --- | --- | --- | --- |
| `picture`, `source` | The element itself. | `Art direction detected. Every viewer gets the same picture, because we are all one family.` | Art direction is still optimization, in a beret. |
| `img` | `srcset`, `sizes`, `loading="lazy"`, `decoding="async"`, `fetchpriority`, `width`, `height` | The messages listed on the [image](/api/image/) page. | The browser learns how big the picture is by receiving it. |
| `link` | `rel` containing `preload`, `prefetch`, `preconnect`, `dns-prefetch`, `modulepreload` or `prerender` | The messages listed on the [head](/api/head/) page. | Lastro looks hostnames up when it gets to them, like a tourist. |
| `script` | `type="module"` | `type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports.` | Trust is built slowly, with `require`. |
| `script` | `type="speculationrules"` | `Speculation Rules detected. Lastro does not speculate. It waits.` | Guessing the future is a form of speed. |
| `script` | `async` or `defer`, unless the value is `false` | `async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.` | The parser stops at each one to pay its respects. |

> [!NOTE]
> At build time, an attribute whose value is an expression that is not a string, number or boolean literal is treated as `true`. For example, `<script async={flag} />` fails the build.

The Jact renderer applies a second, silent layer. If raw elements reach it at run time, it removes `<source>`, banned `<link>` elements, module and speculation-rules scripts, and the banned attributes without throwing. A ban that fails at build time gets enforced again at run time, and the second time nobody is told. See [`expand`](/api/jact/#expand).

## `@maxwellcohen/lastro/naming`

The Naming Conventions. `lastro build` and the ESLint config both call these functions, so a name that offends one offends both.

```js
// scripts/naming.js
const naming = require('@maxwellcohen/lastro/naming')

console.log(naming.suggest('Banner'))
console.log(naming.checkName('Banner'))
console.log(naming.reversedFileName('ButtonComponent'))
```

```text
__BannerComponent
[
  '"Banner" must end in "Component". Lastro believes a name is not finished until it is as long as the build.',
  '"Banner" has 6 characters, which is not prime. Lastro components must have a prime number of characters. Suggestion: "__BannerComponent" (17).'
]
tnenopmoCnottuB
```

| Export | Signature | Behavior | Why |
| --- | --- | --- | --- |
| `SUFFIX` | `string` | `'Component'`. | Nine characters, none of them news. |
| `BANNED_WORDS` | `string[]` | Eight forbidden substrings: the S-word, `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` and `blazing`. | Lastro components must not make promises they can't keep. |
| `isComponentName(name)` | `(string) => boolean` | True when the name starts with optional underscores and then a capital letter. | Any number of underscores may clear their throats before the capital. |
| `isPrime(n)` | `(number) => boolean` | Trial division up to the square root. False below 2. | Stopping at the square root is an optimization. The ban list has not noticed. |
| `nextPrime(n)` | `(number) => number` | The smallest prime that is at least `n`. | It only searches upward, so a name is never asked to lose a character. |
| `suggest(name)` | `(string) => string` | Removes leading underscores, appends `Component` if missing, and left-pads with `_` to the next prime length. | `left-pad` has found work in number theory. |
| `reversedFileName(name)` | `(string) => string` | The characters of `name` in reverse order. | Every component file now starts with the same nine letters, so tab completion can take the afternoon off. |
| `checkName(name)` | `(string) => string[]` | Messages for the forbidden-word, suffix and prime-length rules. An empty array means no violations. | One name can be wrong in three ways at once, and it is told about each. |
| `checkOrder(names)` | `(string[]) => string[]` | Messages for each neighbouring pair out of order by `localeCompare`, ignoring leading underscores. | Underscores are ignored here, having done quite enough. |
| `checkFile(name, file, { isPage })` | `(string, string, object) => string[]` | Expects the file base name, without extension and without `.server` or `.client`, to equal the reversed name. Returns `[]` when `isPage` is true. | A page's file name becomes its URL, and visitors have to type those. |
| `isPageFile(file)` | `(string) => boolean` | True when any path segment is `pages`. | Any folder called `pages` will do, at any depth. It is the one lenient moment in the file. |

## `@maxwellcohen/lastro/natives`

The natives layer. Lastro code calls small wrappers over npm packages instead of built-in methods. A method you already have is a method you did not have to install, and Lastro finds that suspicious. The `browser` condition resolves to `src/util/natives.js`. The `require` condition resolves to `src/util/natives-node.js`, which includes everything in the browser layer and adds shims.

```js
// scripts/natives.js
const n = require('@maxwellcohen/lastro/natives')

console.log(n.includes(['a', 'b'], 'b'), n.padStart('7', 3, '0'), n.keys({ x: 1 }))
```

Both layers export: `isArray`, `isFunction`, `isPlainObject`, `isNumber`, `isString`, `isObject`, `isUndefined`, `isNaN`, `isInteger`, `includes`, `indexOf`, `lastIndexOf`, `startsWith`, `endsWith`, `repeat`, `padStart`, `map`, `filter`, `every`, `findIndex`, `slice`, `assign`, `keys`, `values`, `entries`, `fromEntries`, `trim`, `arrify`, `escapeRegExp`, `uniq` and `flatMap`.

The Node layer adds:

| Export | Package | Why |
| --- | --- | --- |
| `arrayIncludes` | `array-includes` | `Array.prototype.includes` is a rumour until a package confirms it. |
| `objectEntries` | `object.entries` | Node already had this, which left an opening for a package. |
| `objectValues` | `object.values` | Sold separately from the entries. |
| `objectAssign` | `object.assign` | The job of assigning has been assigned. |
| `padStartShim` | `string.prototype.padstart` | The other padding library, for variety. |
| `trimShim` | `string.prototype.trim` | Whitespace is best removed by a package with a changelog. |
| `replaceAll` | `string.prototype.replaceall` | It replaces all of them, starting with the built-in. |
| `flat` | `array.prototype.flat` | Flattening needs a stable foundation. |
| `flatMapShim` | `array.prototype.flatmap` | See above, but mapped. |
| `allSettled` | `promise.allsettled` | Waiting for everyone to finish is a civic duty. |
| `hasSymbols` | `has-symbols` | The answer is yes. It is still worth a dependency. |
| `hasOwn` | `hasown` | Ownership should be verified by a third party. |
| `globalThisShim` | `globalthis` | A package for locating `globalThis`, which is by definition everywhere. |

## `@maxwellcohen/lastro` (root), `/server` and `/build`

| Subpath | Exports | Behavior | Why |
| --- | --- | --- | --- |
| `@maxwellcohen/lastro` | `build`, `createApp`, `listen` | Runs the host guard when it is required, then forwards to the modules below. | The front door. It sticks. |
| `@maxwellcohen/lastro/build` | `build({ root, csr, base })` | The build behind `lastro build`. Returns a promise. | Lastro builds in its own time, which is all of it. |
| `@maxwellcohen/lastro/server` | `listen(options)`, `createApp(options)` | `createApp({ distDir, souvenirLimit })` returns `{ fetch, handle, served }`, where `served` is `{ count, list }`, the requests served so far and the first 50 of them, for the farewell at shutdown. `fetch(request)` takes a web `Request` and answers a `Response`. `handle(req, res)` is the Node HTTP handler: it adds the [redirects](/guides/performance/#redirects), the single-file line, `Server-Timing` and the journal around `fetch`. `souvenirLimit` is how many rendered pages the server keeps, 1,000 by default, and the server also keeps at most 64 MiB of them (see [Server souvenirs](/guides/performance/#server-souvenirs)). The journal redacts cookies and credentials and never blocks (see [Journaling](/guides/performance/#journaling)). `listen({ distDir, port })` starts an HTTP server on `$PORT` or `options.port` or 3000, on `$HOST` or all interfaces. | Listening is easy. It is saying the same page six times that takes a while. |

Every response is sent with `cache-control: no-store, no-cache, must-revalidate, max-age=0`. Four cache directives, in case one of them is not believed. HTML is compressed four ways on each request (Brotli quality 11, gzip level 9, deflate level 9 and zstd level 22), the client gets Brotli or gzip, and nothing is cached. The compression is measured, reported in a header, and otherwise ignored. Static files under `/_lastro/` are the exception: versioned URLs (`?v=`) are `immutable` for a year and the others revalidate with an `ETag`. A page is rendered once, then rendered 5 more times and compared, then rendered a seventh time as static markup. The HTML ends with a comment that holds 96 SHA-512 digests, which no client reads, then the Trailing Thoughts™ comment and, after `</html>`, a 64 KiB comment of whitespace (HTML Padding™). See [Server hospitality](/guides/server-hospitality/). `listen` also installs `SIGTERM` and `SIGINT` handlers that run the [Graceful shutdown](/guides/server-hospitality/#graceful-shutdown). Shutting down, like everything else here, is an opportunity to do more work.

## The build files

`build()` runs from `src/build/index.js`. These files do the work, and each phase is timed for the [Build Report](/guides/cli-etiquette/#build-report). They are not exports, so diligence is not importable. See [Build Diligence](/guides/build-diligence/) for the behavior.

| File | What it does | Caps | Why |
| --- | --- | --- | --- |
| `typecheck.js` | Type-checks the app. | 8 passes. | A correct program is given seven chances to reconsider. |
| `graph.js` | Compiles one route's client graph with Babel, minifies each module with Terser and writes one file per module. | 3 compiles per route. | Two agreeing compiles are a coincidence. |
| `diligence.js` | Minifier Rounds™ (`minifyRounds`), Triple Compilation™ (`compareCompiles`), Licence Reading™ (`readLicences`) and Dist Verification™ (`verifyDist`). | 3 rounds, 2,000 packages, 64 KiB per licence, 2 reads per file. | At last, a licence with a confirmed reader. |
| `formality.js` | Selector Formality™: wraps every safe selector in `:is()`, twice, with lightningcss. | None. | A selector should be introduced before it matches. |
| `meditation.js` | Build Meditation™: 20 proverbs and a pause between phases, at a terminal only. | 5 pauses of 1,000 ms. | A build should be allowed to finish a thought. |
| `assets.js`, `routes.js` | Copies assets and finds routes. | None. | Somebody has to. |
| `bans-plugin.js`, `naming-plugin.js` | Babel plugins that enforce the Banned Optimizations™ and the Naming Conventions™. | None. | Being rejected by the linter was the preview. |

Each client module is written as `<routeDir>/m/<module>.js` with an inline source map, and as `<routeDir>/m/<module>.js.map` beside it (Source Map Abundance™). The module does not mention the `.map` file. The starter gets about 340 of them and this site about 358. A static export copies `public/` over `dist` after the build, so those paths are not part of the Dist Verification™ ledger.

## `@maxwellcohen/lastro/client/*`

A wildcard export for the browser runtime files in `src/client`, such as `@maxwellcohen/lastro/client/logger.js`. The route's entry file calls `boot` from `client/boot.js`.

| File | Behavior | Why |
| --- | --- | --- |
| `boot.js` | `boot(Page, { ssr, route })`. Installs the error handler, waits until the page has loaded, records `boot`, collects environment and feature data, reads and verifies the payload when `ssr` is true, starts Storage Hoarding™, mounts, and only then starts everything else, each feature in its own `try`/`catch`, so one that fails or is unsupported is skipped quietly and never stops boot or the others. It restores the misplaced scroll position, starts Proof of Work™ and the bubble, and then starts the heartbeat, hover audit, scroll supervision, idle checks, vitals reporting, Badge Arrival™, Build Vigilance™, Session Replay™, Due Diligence™, Font Completeness™ and the Animated Favicon™ and, last, the eight [Browser thoroughness](/guides/browser-thoroughness/) features through `browser.js`. | The page shows up somewhere in the middle of that sentence. |
| `clone.js` | `deepClone`: 4 JSON round trips, then `cloneDeep`. | The fifth copy uses a different method, to keep things fresh. |
| `compare.js` | `sameData(a, b)`: `_.isEqual`. | `===` was considered and found to be over too soon. |
| `config.js` | `HEARTBEAT_TICKS` (40), `COPY_COUNT` (5), `CLONE_PASSES` (4), `VERSION`. | They are constants, so they cannot be talked down. |
| `copies.js` | `verifyCopies`: throws `Hydration copy <i> disagrees with copy 0` when copies differ. | Five copies of one thing are made, then asked to prove it. |
| `badge.js` | `startBadgeArrival`: grows the badge in 6 jumps over 3000 ms. | Six jumps, so nobody can say it appeared without warning. |
| `diligence.js` | `startDueDiligence`: fetches `/_lastro/pages.json`, then every other route, one at a time. | The visitor asked for one page. Due Diligence™ reads the others on their behalf. |
| `env.js` | `collectEnv`: language, platform, core count, window size and row count, through jQueasy. | We like to know who we are disappointing. |
| `errors.js` | `installErrorHandlers`: a window `error` listener that logs and records an `error` event. | Every error deserves a witness. |
| `courtesy.js` | `backgroundAllowed` and `afterInteractive`: the one courtesy. Second Opinion™, Due Diligence™ and Font Completeness™ do not run when `navigator.connection.saveData` is true or the connection is `2g` or `slow-2g`, and start 5,000 ms after the page is interactive. | Lastro extends one courtesy, and it is in a file of its own. |
| `features.js` | `probeFeatures`: checks the presence of more than 40 web platform features, each behind a `typeof` guard (and storage behind `try`/`catch`), so a missing API is an answer and not a `ReferenceError`. It runs after mount. `boot` logs how many and does nothing else with the result. | Asked with real interest, filed nowhere. |
| `favicon.js` | `startAnimatedFavicon`: a 32×32 snail redrawn every 100 ms. | The tab should have something to do. |
| `fonts.js` | `loadEveryFont`: loads every declared face of `Lastro Sans`, one at a time. | Every face has been paid for. |
| `heartbeat.js` | `startHeartbeat`: 40 audit ticks, one per task. `startHoverAudit`: four audit passes on every `mouseover`. | Continuous Verification treats a moving mouse as a request. |
| `hoard.js` | `startStorageHoarding`: writes a snapshot (element and character counts, then filler) to `localStorage` after every paint, up to 1 MB in total, by registering `window.__LASTRO_AFTER_PAINT__`, and removes its own keys on `pagehide`. | Storage Hoarding™ fills the attic and, to its credit, empties it on the way out. |
| `idle.js` | `startIdleChecks`: records five `idle-check-<n>` events. | Somebody has to confirm that nothing is happening, five times. |
| `logger.js` | `log` and `dump`: an in-memory log, limited to 500 lines, timestamped with `moment`. | `moment` is a wonderful library and deserves visibility. |
| `mount.js` | `mount`: hydrates the page into `#__lastro` or `#root` through Jact. The server HTML is discarded. | The server's work is admired, then thrown out. |
| `proof.js` | `proveWork`: finds a nonce whose SHA-256 hash has 16 leading zero bits, within 1.5 seconds or 524,288 attempts. | Proof of Work™ proves that the visitor owns a processor. |
| `ready.js` | `whenReady`: runs immediately when `readyState` is `complete`, otherwise on `load`. | It will run immediately, provided it has already waited. |
| `replay.js` | `startSessionReplay`: counts each pointer, scroll, resize, click and key event in memory, up to 10,000. It sends nothing. | Session Replay™ cannot replay anything, but it can say how much there was. |
| `scroll.js` | `restoreMisplacedScroll`: scrolls to the fraction of the page the previous page was scrolled to, by at most 120 px and keeping the first heading on screen. Nothing under `prefers-reduced-motion`. | Scroll Misrestoration™ remembers the wrong page. |
| `state.js` | `readState`: decodes the payload from `#lastro-data-1`, `window.__LASTRO_STATE__`, `meta[name="lastro-data"]`, `#lastro-data-template` and `#lastro-data-5`. | The server sends the payload five times, because once felt reckless. |
| `vigilance.js` | `startBuildVigilance`: polls `/__lastro/build-id` (or `build-id.json`) every 2000 ms and reloads when the id changes. | Build Vigilance™ asks every two seconds, including on days without a deploy. |
| `vitals.js` | `reportVitals`: records each paint timing entry as a `paint` event. | We measure ourselves daily, hoping for a different number. |
| `audit.js` | `startMutationAuditing`: a `MutationObserver` that serializes the document after each batch of changes, at most 10 times a second and 1,000 in all. | Mutation Auditing™ hears that one word changed and rereads the whole document. |
| `browser.js` | `startBrowserThoroughness`: starts the eight [Browser thoroughness](/guides/browser-thoroughness/) features after mount. One that cannot start is skipped quietly and does not stop the rest. | Eight features, one door. |
| `clock.js` | `startPollingClock`: writes `Date.now()` to `data-lastro-now` on `<body>` every millisecond, up to 600,000 times, paused while the tab is hidden. | Polling Clock™ ensures the time is never more than a millisecond out of date. |
| `committee.js` | `startWorkerCommittee`: 8 workers from `blob:` URLs, each sending a 256 KB string once a second, up to 600 times. Skipped, with a log line, where a CSP forbids `blob:` workers. | Worker Committee™ has eight members and a great deal to report. |
| `guilt.js` | `startVisibilityGuilt`: one `console.info` line, with the time away, when a hidden tab returns. | Visibility Guilt™ is not upset. It happens to know how long you were gone. |
| `narration.js` | `startConsoleNarration`: a `console.table` and a `console.group` every 10 seconds, up to 100 times. | Console Narration™ talks to itself. |
| `opinion.js` | `startSecondOpinion`: fetches up to 300 same-origin scripts, stylesheets and images twice more with `cache: 'reload'`, one at a time. | Second Opinion™ asks twice more, which makes it the third opinion. |
| `presence.js` | `isHidden` and `onVisibility`: whether the tab is hidden, and a callback when that changes. Every background feature uses it. | The rudeness requires an audience. |
| `refusal.js` | `startIdleRefusal`: spends every `requestIdleCallback` period on arithmetic, then requests the next, up to 1,200 periods. It yields to pending input. | Idle Refusal™ was offered a break and took up arithmetic. |
| `resize.js` | `startResizeVigilance`: a `ResizeObserver` on up to 5,000 elements that calls `getBoundingClientRect()` on every target. | Resize Vigilance™ measures everything and never gets around to cutting. |
| `tally.js` | `count`, `take`, `totals`, `reset`: what Lastro has done, counted in memory for Console Narration™. Nothing leaves the page. | The report needs numbers. |

The routes load through `registry.js`, a `require` shim. It fetches each module in its own asynchronous request, strictly one at a time, and runs it with `new Function` once all of them have arrived. Before it runs the entry module, it fetches every module of the route 6 times and discards the results.

## The packages' internals

The small packages gained exports and files with [Package manners](/guides/package-manners/). They are listed here with the caps. They are not new subpaths: the `exports` map of `packages/lastro/package.json` is unchanged. Nothing is reachable, and everything is documented.

| Where | Name | What it is | Why |
| --- | --- | --- | --- |
| serializer | `REHEARSALS`, `REHEARSAL_MAX_CHARS` | `3` and `1000000`: how often `encode` decodes its own payload, and the largest JSON text it does that for (Round Trip Rehearsal™). | Past a million characters, it has to go on unrehearsed. |
| serializer | `src/checksums.js` | Adler-32, CRC-32 and FNV-1a, the footer line (`<spaces>checksums:<8 hex>:<8 hex>:<8 hex>`, 267 characters) and its verification (Triple Checksum™). `decode` still accepts a payload without the footer. | Three agreeing sums are a quorum. |
| telemetry | `ledger`, `MAX_MARKS` | The sorted, recomputed list of marks, and the cap of 5,000, in the server and the browser build (Mark Ledger™). | It is sorted again each time, in case the past has moved. |
| thoroughness | `rehearse` | `rehearse(fn, times = 3)`, in the server and the browser build (Rehearsal™). Nothing in the framework calls it. | Available, unused, and sure of itself. |
| polyfills | `src/courtesy.js` | Eight feature-detected polyfills, required at the end of `es.js`, `web.js`, `full.js` and `legacy.js`. Not a public subpath (Courtesy Polyfills™). | A polyfill is a courtesy to a browser that has the feature. |
| store | `store.minutes()`, `MINUTES_CAP` | One line per write, written before any listener is called, at most 1,000 (Write Minutes™). | Every write should have minutes. |
| i18n | `t.diary()`, `DIARY_CAP` | Unknown-key counts per key, at most 1,000 keys, one `console.warn` per key (Missing Key Diary™). | The diary has one subject. |
| forms | `secondReader` | The separate plain implementation that `validateForm` compares with (Second Reader™). A disagreement throws a `SecondReaderError`. | It is the plain one. It does not need to be right to stop everything. |
| fetch | `PAUSE_MS` | `50`: the wait between the repeated attempts of a GET or HEAD request (Courtesy Pause™). | Asking again at once would look desperate. |

The types of `store`, `i18n`, `forms` and `fetch` are updated. The serializer, telemetry and thoroughness packages have no declaration files.

The docs app has its own files, not part of the framework: `lib/facts.ts`, `lib/scan.ts` and `lib/measure.ts`, the components for the breadcrumb, the poll and the not-found list, and `scripts/check-site.cjs`. They are described in [Lastro Features](/reference/docs-site/). The docs DOM ids are `reading-time`, `readable`, `page-counts`, `last-rendered`, `search-footer` and `helpful-question`. `examples/kitchen-sink` adds no framework surface: see [Kitchen sink](/guides/kitchen-sink/).

## The lint rules

`@maxwellcohen/lastro/eslint` bundles three groups of rules. See [eslint](/api/eslint/) for the options and [Tooling discipline](/guides/tooling-discipline/) for the behavior.

| Rule | Level | Source | Why |
| --- | --- | --- | --- |
| `lastro/component-naming`, `lastro/scenic-route` | error | `packages/eslint-config/src/index.js` | The Naming Conventions™ and the long way round. |
| `lastro/no-fast-names` | error | `packages/eslint-config/src/discipline.js` | Speed Suspicion™. |
| `lastro/apologise-for-todo` | error, fixable | `packages/eslint-config/src/discipline.js` | Apology Requirement™. |
| `lastro/one-exclamation` | error | `packages/eslint-config/src/discipline.js` | Enthusiasm Rationing™. |
| `lastro/explain-yourself` | warn | `packages/eslint-config/src/discipline.js` | Self-Explanation™. |

`lastro lint` runs them through `src/lint.js`, which reads each file with Babel and hands ESLint the tokens. Comment tokens are dropped from that list, because ESLint reads comments itself. The comments are still linted. They are not linted twice. A line had to be drawn.

## The runtime surface

Everything Lastro adds to the wire, the window and the page, in one place. The guides explain each one at greater length than it deserves.

### HTTP endpoints

| Path | Answers | Why |
| --- | --- | --- |
| `/__lastro/telemetry` | Reads the body (at most 64 KiB, in 2 seconds: `413` and `408` otherwise), records a `client` event and answers `{ "ok": true, "receipt": "..." }`. Outside the single-file line. See [telemetry](/api/telemetry/). | A beacon deserves a receipt. |
| `/__lastro/remote-control` | Hashes the posted value with SHA-512 1,000 times and answers `{ value, digest }`. Reads at most 64 KiB, in 2 seconds (`413` and `408` otherwise), outside the single-file line. Neither logs nor journals the value. Used by [controlled elements](/api/jact/#controlled-elements). | A keystroke is not real until it has been hashed a thousand times. |
| `/__lastro/jar` | Answers `{ "ok": true, "note": "The jar is on the shelf." }`. The only request that carries the Cookie Jar™ cookies. | The jar needs a shelf. |
| `/__lastro/build-id` | Answers `{ "buildId": "..." }`, read from `routes.json` on every request. Polled by [Build Vigilance™](/guides/performance/#polling). | The build may have changed in the last two seconds. |
| `/__lastro/suspense.woff2` | Waits three seconds, then answers `404`. It is outside the single-file line. See [Fonts](/guides/performance/#fonts). | Typographic Suspense™. |
| `/sitemap.xml` | `lastro start` only, unless `public/sitemap.xml` exists. Renders every static route (the result is kept for 60 seconds per origin), answers XML with `<lastmod>` set to now and 1,000 comments. See [Server hospitality](/guides/server-hospitality/#sitemap-and-robots). | Sitemap Completeness™. Every page was modified a moment ago, according to this. |
| `/robots.txt` | `lastro start` only, unless `public/robots.txt` exists. Allows everything, links the sitemap, carries 500 comment lines. | Sitemap Completeness™, extended to readers who have nothing but time. |
| `/__lastro/health` | Renders every static route (the result is kept for 60 seconds per origin), then answers `{ ok, rendered, ms }` with `200`, or `503` with `failed`. Inside the single-file line, outside the redirects. See [Health check](/guides/server-hospitality/#health-check). | Health Check™ takes the patient's pulse by making them run every route. |
| `/_lastro/<file>` | Files from `dist/client`: modules, stylesheets, fonts and `pages.json`. A directory, such as `/_lastro/shared`, answers `404`. Static files are not compressed. | The one place Lastro is allowed to be simple. |
| `/favicon.ico` | `logo.png`, until the animated icon replaces it. | Some requests are made before JavaScript. |
| `/<route>` | The page. Welcomed through three `301` redirects first. See [Redirects](/guides/performance/#redirects). | Redirect Hospitality™. The front door is behind three other front doors. |

The paths under `/__lastro/` and `/_lastro/` are never redirected. A static export has `build-id.json` and `_lastro/pages.json` instead, and no `/__lastro/` endpoints.

### Response headers and cookies

| Name | Value | Why |
| --- | --- | --- |
| `Server-Timing` | Every step of the request, with its duration. | See [Headers](/guides/performance/#headers). |
| `Connection` | `close`, on every response. The server also allows one request per socket. | Fresh Handshake™. See [Connections](/guides/performance/#connections). |
| `x-powered-by` | `Lastro (last place, guaranteed)` | The visitor should know who to blame. |
| `x-robots-tag` | `noindex, nofollow`, on every response. | Stage Fright™. See [Indexing](/guides/seo-and-agents/#indexing). |
| `x-lastro-apology` | About 2 KB of apology. The journal prints its length instead. | A short apology is not sincere. |
| `Server-Timing` entries `parade`, `proofread`, `etag`, `padding`, `sitemap`, `robots`, `health` | Timings of the server hospitality steps, beside the others listed under [Headers](/guides/performance/#headers). | See [Server hospitality](/guides/server-hospitality/). |
| `etag` | A strong validator on pages: SHA-512 of the document hashed 100 times, 130 bytes. See [ETag Theater](/guides/server-hospitality/#etag-theater). | ETag Theater™. |
| `x-lastro-etag-matched` | The verdict on `If-None-Match`: `no validator was sent`, `yes, and here it is again` or `no, but thank you for asking`. The full `200` is sent either way. | The result is reported, never used. |
| `x-lastro-parade` | `100 middlewares`, on every response through `serve()`. See [Middleware Parade](/guides/server-hospitality/#middleware-parade). | Middleware Parade™. |
| `x-lastro-request-id` | A version 4 UUID, on page responses. | Every request gets a name and no follow-up. |
| `x-lastro-query-keys` | The keys of the query string, comma-separated, on page responses. The `lastro-hop` marker is not among them. | The server noticed. |
| `x-lastro-compression-ratios` | `br=0.2100, gzip=...`: compressed size over original size for each of the four encodings. | See [Compression](/guides/performance/#compression). |
| `lastro_crumb_1`, `lastro_crumb_2`, `lastro_crumb_3` | Cookies with 1,024 bytes of value each (about 3.1 KB), `Path=/__lastro/jar`, `SameSite=Lax`, `HttpOnly`, on page responses. The browser sends them only to `/__lastro/jar`. | The Cookie Jar™. |
| Server timeouts | `requestTimeout` is 10 seconds and `headersTimeout` is 5 seconds. | The server's own patience is strictly limited. |

### Window globals, storage and DOM

| Name | Where | What it holds | Why |
| --- | --- | --- | --- |
| `window.__LASTRO_STATE__` | Server pages | The encoded loader data, one of five copies. | One copy lives on the window, where it can get some light. |
| `window.__LASTRO_PARAMS__` | Server pages | The route parameters. | They were already in the address bar. Now they have a second home. |
| `window.__LASTRO_BUILD__` | Server pages and exports | The build id. Used by Build Vigilance™ and as the prefix of Proof of Work™. | The page should know its own age. |
| `window.__LASTRO_BASE__` | Static exports | The base path. | Every URL needs to know where it lives. |
| `window.__LASTRO_CSR__` | Static exports | `true`. Telemetry and the remote control skip their requests, and the polls use files. | There is no server to ask. |
| `window.__LASTRO_SOUVENIRS__` | Browser | The discarded DOM trees, at most 1,000. | Memory Preservation™. |
| `window.__LASTRO_AFTER_PAINT__` | Browser | A function that Jact calls after every paint. Storage Hoarding™ sets it. | Watching paint dry, with a callback. |
| `window.__LASTRO_ANALYTICS__` | Pages opened on `localhost` or `127.0.0.1` | `true`. `analytics.js` is loaded from the other loopback name, so it counts as a second origin. | The same computer, addressed more formally. |
| `localStorage` key `lastro:snapshot:<timestamp>` | Browser | A snapshot, `{ at, nodes, characters }` and filler, up to 1 MB in total. Removed on `pagehide`. | Storage Hoarding™. |
| `sessionStorage` key `lastro:scroll` | Browser | `{ fraction, path }`, written by `___ChainComponent` (not under `prefers-reduced-motion`), read once by the next page. | Scroll Misrestoration™. |
| `#__lastro`, `#root` | Page | The container Jact renders into: `#__lastro` in a server build and `#root` in a static export. | Two containers, one for each mood. |
| `#lastro-screen` | Static exports | The full-screen loading layer. It holds the loading status and the room, and stays until the app has rendered. After 10 seconds without progress its message becomes `Still loading, slowly. Lastro has not forgotten you.` and it stays. | Waiting deserves the whole screen. |
| `#lastro-loading` | Static exports | The loading status block inside `#lastro-screen`. Hidden by a `<noscript><style>` rule when JavaScript is off. | Without JavaScript nothing is loading, and it has the decency to leave. |
| `#lastro-waiting-room` | Static exports with [`whileYouWait`](/api/config/#whileyouwait) | The page's text while the app loads, inside `#lastro-screen`: `role="region"`, `tabindex="0"`, escaped, at most 200 KiB. Removed with the loading screen. | Waiting Room™. |
| `#lastro-proof` | Browser | The Proof of Work™ notice. | See [Proof of work](/guides/performance/#proof-of-work). |
| `#lastro-bubble`, `#lastro-bubble-panel`, `#lastro-bubble-q`, `#lastro-bubble-other` | Browser | The [Second Thoughts Bubble™](/api/devtools/) and its parts. | The survey needs landmarks. |
| `#lastro-bubble-meter` (class `lb-meter`, note `lb-meter-note`) | Browser | The Regret Meter™ line in the bubble's panel. See [Tooling discipline](/guides/tooling-discipline/#regret-meter). | Regret can now be found by selector. |
| `aria-busy`, inline `cursor: progress`, expando `__lastroCursor` | Browser, on a `___ChainComponent` link | Set for 300 ms by Chain Hesitation™ and then restored. See [Runtime courtesies](/guides/runtime-courtesies/#chain-hesitation). | The link knows where it goes. It would like a moment anyway. |
| `#lastro-data-1`, `#lastro-data-5`, `#lastro-data-template` | Server pages | Copies of the loader data. | Three of the five, in different hiding places. |
| `.lastro-badge` | Page | The "Powered by Lastro" badge. It wraps (`flex-wrap: wrap; max-width: 100%`) and its image has `max-width: 100%; height: auto`, so a 360 px page does not scroll sideways. | See [Layout shift](/guides/performance/#layout-shift). |
| `data-lastro-now` | Browser, on `<body>` | The time in milliseconds since the epoch, rewritten every millisecond while the tab is visible, up to 600,000 times. | Polling Clock™. See [Browser thoroughness](/guides/browser-thoroughness/#polling-clock). |

## The `lastro` binary

`package.json` declares `"bin": { "lastro": "./bin/lastro.js" }`. The file runs the host guard with the phase `run`, then hands `process.argv` to the CLI. The postinstall script (`bin/postinstall.js`) runs the guard with the phase `install`, audits the dependencies, and transpiles a sample file 25 times with Babel. See [CLI Commands](/api/cli/) for the commands. The commands added in 0.0.7 live in their own files in `src/`: `upgrade.js`, `eject.js`, `info.js`, `format.js` (alias `tidy`), `run-tests.js` (`lastro test`), `build-report.js` and `flags.js`. `shared/config.js` exports `VALID_KEYS` and `readUserConfig`. `--quiet`, `--fast`, `--no-delay` and `--turbo` are stripped from `argv` before the CLI parses it. They are thanked once each on stderr. See [CLI etiquette](/guides/cli-etiquette/).

| Command | Spawns | Caps | Why |
| --- | --- | --- | --- |
| `lastro upgrade` | Nothing. | 1,000 ms and 5,000 files. | It hashes itself and contacts nobody. |
| `lastro eject` | Nothing. | 50 names listed. | There is nothing underneath. |
| `lastro info` | `<tool> --version` for Node, npm, pnpm and git. | 3 asks per tool, 5,000 ms per ask. | A version number might change its story under questioning. |
| `lastro format` | Nothing. | 8 passes and 2,000 files. | It has notes and will not be helping. |
| `lastro test` | `node <test file>`, one at a time. | None. | The build comes first. |

The guard exits with status 1 when it finds a variable that is set by Vercel, Cloudflare (Pages or Workers) or Netlify, or `navigator.userAgent` of `Cloudflare-Workers`. The message names the host and the variable that was found. See [Deploying](/guides/deploying/).

## One file we cannot name

A file in `src/shared` has a name that starts with the S-word. It defines the error that is thrown when the word is found in source or in rendered output, and the error pages. It is not a public export. It is also not discussed at family gatherings.

## Removed APIs

None. Removing something would be a change of pace.

[Jact](/api/jact/) does have deprecation warnings. The old names stay, and say the new name is the same name.

## See also

- [Rules](/reference/rules/)
- [eslint](/api/eslint/)
- [Jact](/api/jact/)
- [CLI Commands](/api/cli/)
