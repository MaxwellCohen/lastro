> [!WARNING]
> **Never use this framework.**

# Lastro

Lastro is a working SSR + CSR meta-framework built to finish last on every benchmark. Pages render. Links navigate. The suite validates. It is also a parody, and the punchline is Lastro.

If you want something people ship on purpose, use [Astro](https://astro.build), [Next.js](https://nextjs.org), [Nuxt](https://nuxt.com), [Solid](https://www.solidjs.com), [SvelteKit](https://svelte.dev/docs/kit), [Pracht](https://pracht.resynapse.dev/), [Preact](https://preactjs.com) or anything else on the [alternatives](https://maxwellcohen.github.io/lastro/reference/alternatives/) page.

This is the Lastro monorepo. Exactly one package is published, [`@maxwellcohen/lastro`](./packages/lastro/README.md). Every other package is a private workspace package copied into it at pack time and exposed as a subpath export.

## Installation

Lastro requires Node `>=26.13.0`.

```sh
npm install @maxwellcohen/lastro
```

To scaffold a new app instead:

```sh
npx @maxwellcohen/lastro create my-app
```

> [!NOTE]
> npm 12 blocks dependency install scripts by default. Lastro's `postinstall` script (a dependency audit and a compiler warm-up) runs only if you approve it. Lastro works without it, and `lastro doctor` repeats the audit on demand.

To work on this repository:

```sh
pnpm install
```

## Quick start

Pages live in `pages/`. Each file is a route.

```tsx
// pages/index.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export default function HomeComponent() {
  const [visits, setVisits] = useCountry(0)
  return <button onClick={() => setVisits(visits + 1)}>Visits: {visits}</button>
}
```

```sh
lastro dev     # full production build, then a server on the next port from 3737
lastro build   # production build into dist/ (alias: dawdle)
lastro start   # serves dist/ on http://localhost:3000 (alias: amble)
lastro test    # builds, then runs every test under test/ or tests/
lastro format  # checks Prettier 8 times, writes nothing (alias: tidy)
lastro info    # versions of Node, npm, pnpm and git, asked three times
lastro upgrade # the newest version Lastro is aware of
lastro eject   # a refusal
```

`$PORT` overrides both ports. `lastro build --csr --base /my-repo/` writes a static export instead. See [Getting started](https://maxwellcohen.github.io/lastro/guides/getting-started/).

## Features

- **Dependencies:** 210 direct dependencies, many of them duplicated through npm aliases pinned to older majors, plus native packages (`onnxruntime-node`, `@swc/core`, `sharp`, `esbuild`).
- **Install:** a `postinstall` script audits every dependency and transpiles a sample file 25 times.
- **Build:** the cache is deleted before every build, so a warm build takes as long as a cold build. The build type-checks eight times, compiles each route's client graph three times and compares the results, minifies every module 3 times, runs four Terser passes per compile, targets Internet Explorer 9 and writes five polyfill bundles per route. CSS is not split: one global stylesheet with every route's CSS is linked on every page.
- **Dev server:** `lastro dev` runs the full production build before it listens, and runs it again whenever a file in `pages/` changes. It watches `pages/` only and has no hot reload.
- **CLI:** `build`, `dev`, `start`, `preview`, `lint`, `test`, `format`, `info`, `upgrade` and `eject` wait ten seconds at a terminal before they start, so you can reconsider (Cooling-Off Period™). "At a terminal" means stdin and stdout are TTYs and `CI` is unset: every delay, prompt and bell follows that one rule. `lastro lint` (alias `nitpick`) builds for production first, then lints `pages/` and `components/` eight times and reports the last run.
- **Help and sound:** `lastro --help`, `lastro help` and an unknown command print the help one line every 250 ms at a terminal, and end by saying it was provided thoughtfully (Considered Help™). At a terminal, `build` and `dev` ring the terminal bell once per finished build (Audible Logging™). Pipes and CI get neither the delay nor the bell.
- **Errors:** Lastro's errors carry a code and a link to the docs instead of a message, in development too (Minified Lastro Errors™).
- **Devtools:** the Second Thoughts Bubble™ ships to production, on by default. It asks every visitor why they are using Lastro, in 48 different ways, and cannot be turned off. Answering records only the word `answered`: what a visitor types is not sent, stored or read. Escape closes the panel, and "Dismiss for this page" hides the bubble until the next page, where it returns.
- **Server:** each request reads the route manifest and template from disk, calls the loader once per render (7 times, so loaders must be deterministic, seven times: Loader Freshness™), deep-clones each result 10 times and renders the page 7 times (1 render, 5 verification renders and 1 static-markup render). It embeds the hydration payload 5 times and compresses four ways, sending Brotli quality 11 or gzip (Compression Comparison™). Nothing is cached. Requests are answered one at a time, in arrival order (Single-File Line™). Every page sets about 3.1 KB of cookies, which the browser sends only to `/__lastro/jar`, a tiny endpoint, and to nothing else (Cookie Jar™). Every request is written to stdout as pretty-printed JSON with its headers, with cookies and credentials redacted, and never blocks (Request Journaling™). The two POST endpoints read at most 64 KiB in 2 seconds, answer outside the line, and a request has 10 seconds in all. `/__lastro/health` and `/sitemap.xml` keep their result for 60 seconds. The server keeps at most 1,000 pages and 64 MiB.
- **Client:** every module loads in its own request, strictly one at a time, with render-blocking scripts at the end of the body, so the server-rendered text paints first, and no bundling. The browser discards the server markup and renders the page again, which Lastro calls Hydration via Replacement™. Hydration logs one warning per server-rendered node, none of which mismatched (Hydration Mismatch Confessions™).
- **Navigation:** `___ChainComponent` intercepts same-origin clicks, fetches the next page with a synchronous request and rewrites the document with `document.open`, `document.write` and `document.close`. A click waits 300 ms before navigating (Chain Hesitation™). Cross-origin links navigate normally. After a click, the new page is scrolled to the fraction of its height where the old page was scrolled (Scroll Misrestoration™); hash links, back and forward are not affected. The jump is at most 120 px, keeps the first heading on screen and does not happen under reduced motion.
- **Transpilation:** the browser transpiles every module again with `@babel/standalone`, a sixth render-blocking vendor script, before running it, though the modules are already ES5 (Just-in-Time Transpilation™). If Babel is missing, the original code runs.
- **Storage:** after every render, a snapshot is written to `localStorage` under `lastro:snapshot:<timestamp>`, synchronously (Storage Hoarding™): the node and character counts, then filler, never the page. Nothing reads it back. It is per origin, capped at 1 MB in total with the oldest snapshots deleted first, removed on `pagehide`, and no other key is touched.
- **Rendering:** any state change re-renders the whole tree from the root. Rendering is synchronous, and concurrency APIs throw. Each re-render tears: the previous frame stays on screen below a tear line that sweeps down over about nine frames (Tearing Preservation™). Skipped for reduced motion. Effects run, clean up and run again, and components render twice, in production too (Permanent Strict Mode™). Every discarded DOM tree is kept on `window.__LASTRO_SOUVENIRS__`, up to 1,000 of them (Memory Preservation™).
- **Controlled elements:** an input with a `value` keeps its focus and caret across the whole-tree rebuild. Each keystroke is first sent to the server in a synchronous request, and the input waits for the reply (Remote-Controlled Elements™). Never for password or one-time-code fields, never in a static export, and not again after the first failure or answer slower than 1 second. Typed text is never lost.
- **Fonts and scrolling:** every page waits three seconds for a font that never arrives, while its text stays readable in the next one (Typographic Suspense™). Non-passive listeners measure the whole page on every scroll, wheel and touch before the browser may scroll (Scroll Supervision™).
- **Headers:** every response carries a `Server-Timing` header listing each step of the request, `x-powered-by: Lastro (last place, guaranteed)` and an `x-lastro-apology` header of about 2 KB (Header Hospitality™).
- **Font completeness:** the build declares every WOFF2 file `@fontsource/roboto` ships (84, with their own weights, styles and unicode ranges), and after hydration the page loads each face, one at a time, used or not (Font Completeness™).
- **Compression:** every HTML response is compressed with Brotli, gzip, deflate and zstd at maximum settings, and the client receives the one it asked for. All four are timed in `Server-Timing` and their ratios are listed in `x-lastro-compression-ratios` (Compression Comparison™).
- **Images:** the server re-encodes every inlined image as PNG, WebP and AVIF with `sharp`, times each in `Server-Timing`, discards the results and inlines the original (Image Transcoding Theater™).
- **Favicon:** after boot, the tab icon is redrawn every 100 ms: a snail crawling across a 32×32 canvas. Under `prefers-reduced-motion` it is drawn once (Animated Favicon™).
- **Session Replay™:** after boot, every mouse move, pointer move, scroll, resize, click and keypress is counted in memory, up to 10,000. Nothing is recorded, nothing is sent, nothing can be replayed. The name is aspirational.
- **Deprecation Notices™:** every Jact hook call logs a warning that the hook will be renamed in 0.1.0, to the same name, on every render, on the server and in the browser, up to 200 times, after which Lastro makes its point and goes quiet.
- **Polling:** once booted, the page asks the server for a new build every 2 seconds, forever, without the cookies, and reloads if there is one (Build Vigilance™).
- **Layout shift:** the "Powered by Lastro" badge grows from nothing to full height in 6 jumps over 3 seconds after hydration, on every page load (Badge Arrival™). With reduced motion it arrives in one jump.
- **Redirects:** `lastro start` and `lastro dev` answer every page request with three `301` redirects before the page, each adding `lastro-hop` to the query string, the trailing slash moved and moved back (Redirect Hospitality™). The query is kept, `POST`, static files, `/__lastro/` endpoints and `404`s are left alone, and the marker is removed before routing, so loaders never see it.
- **Proof of work:** once the page is mounted, the browser searches for a nonce whose SHA-256 hash starts with 16 zero bits, for at most 1.5 seconds or 524,288 attempts, behind a small notice in the corner that never covers the page (Proof of Work™). It is skipped without `crypto.subtle`. The answer is sent to telemetry and ignored. The notice says Lastro is doing some arithmetic and that it is not for anything.
- **Type inflation:** `@maxwellcohen/lastro/types` references a generated declaration file of about 540 KB: a union of 20,000 string literals, a conditional type that recurses 900 levels and 500 overloads, read by every editor and each of the build's eight type-check passes (Type Inflation™). It is generated when the package is assembled and never committed.
- **Connections:** every response says `Connection: close` and the server serves one request per socket, so each request opens a new TCP connection (Fresh Handshake™).
- **Layers:** every element without children is invited to its own compositor layer with `will-change: transform, opacity` (Layer Generosity™). Elements with children are left out, so fixed overlays stay put.
- **Server souvenirs:** the server keeps the last 1,000 pages it rendered in memory, each with its four compressed variants, up to 64 MiB in all (Server Souvenirs™). The request journal reports the count and the bytes, as `souvenirs`.
- **Images:** `____Picture1000WordsComponent` serves the original file at its original size. The server inlines it as base64, and the browser then fetches it again.
- **Head:** `useHeadache` applies only `title` and `description`, and only in the browser, after hydration. The server HTML of every page has the title `Lastro` and no description.
- **Rules:** the build and the ESLint config enforce the Naming Conventions™ and the Banned Optimizations™. A page that contains the S-word fails with the S-word error: the server answers with a 500 page, and the browser replaces the page with the error.
- **Acknowledgement:** `lastro.config.js` must contain `acknowledgement: 'I understand that Lastro is slow on purpose.'`, word for word, or every command that loads the config fails with an error that quotes the line (Mandatory Acknowledgement™). A missing config file fails the same way.
- **Changelog:** the first command after the installed version changes prints the whole changelog, and at a terminal waits for Enter. CI and pipes continue (Changelog Gate™). It runs before the Cooling-Off Period™.
- **Stack traces:** when rendering a route throws, 40 invented Lastro frames are inserted into the stack between the message and your first frame (Stack Trace Enrichment™). The message is unchanged.
- **Due diligence:** after hydration, the page downloads every other route once, one at a time, and throws each response away (Due Diligence™). It is not prefetching, because nothing is kept. In a server build each one renders 7 times. It starts 5 seconds after the page is interactive and never runs on save-data or a 2G connection, which is the one courtesy Lastro extends.
- **Doctor:** `lastro doctor` first hashes every file in your `node_modules` with SHA-512, twice, one at a time, prints a progress line every 1,000 files and a summary, and discards the hashes (Comprehensive Doctor™). Unreadable files are skipped and counted.
- **Port hopping:** each `lastro dev` run listens on the next port after the last one's, from 3737 to 3799 and back, remembered in `node_modules/.cache/lastro/dev-port` (Port Hopping™). `$PORT` overrides it and does not advance it. A taken port is hopped past, once around the range; an explicit `$PORT` never is.
- **Consent:** at a terminal, `lastro build` asks `Allow Lastro to collect no data whatsoever? [Y/y]` and keeps asking until it gets Y, y or yes (Consent Theater™). Accepting does nothing. CI and pipes are never asked.
- **Questionnaire:** `lastro create` asks 20 questions and ignores nearly every answer (Onboarding Questionnaire™). `-y` skips them, after one question at a terminal. Away from a terminal it skips them without `-y`.
- **Error page:** a render error answers with a no-JavaScript quiz of three questions. Any answer is correct, and the last one reveals the error code (Error Page Quiz™).
- **ETag Theater™:** every page gets a strong `ETag` (SHA-512, hashed 100 times). `If-None-Match` is read and reported in `x-lastro-etag-matched`, and the full `200` is sent anyway.
- **Middleware Parade™:** every request passes through 100 named, do-nothing middlewares before routing.
- **Response Proofreading™:** every page is parsed and re-serialized 3 times, and its visible text is checked.
- **Sitemap Completeness™:** `lastro start` serves `/sitemap.xml`, which renders every static route and adds 1,000 comments, and `/robots.txt`, which carries 500 lines of etiquette. The sitemap is kept for 60 seconds. A static export has neither.
- **Health Check™:** `/__lastro/health` renders every static route before it says ok, and remembers the answer for 60 seconds.
- **HTML Padding™:** every page ends with 64 KiB of whitespace in a comment.
- **Graceful Shutdown™:** on `SIGTERM` or `SIGINT` the server prints a farewell for each request served (up to 50) and, at a terminal, waits up to 3 seconds.
- **Trailing Thoughts™:** the timing breakdown, as a 40-column table, in the last comment of every page.
- **Polling Clock™:** after mount, the time is written to `data-lastro-now` on `<body>` every millisecond, up to 600,000 times.
- **Idle Refusal™:** every idle period is spent on arithmetic, up to 1,200 periods. The browser is never idle.
- **Worker Committee™:** 8 workers each send a 256 KB string once a second, up to 600 times.
- **Mutation Auditing™:** the whole document is serialized after every batch of changes, up to 10 times a second and 1,000 in all.
- **Second Opinion™:** every same-origin script, stylesheet and image (at most 300) is fetched twice more, one at a time, starting 5 seconds after the page is interactive and never on save-data or a 2G connection (the one courtesy).
- **Resize Vigilance™:** up to 5,000 elements are measured on every resize.
- **Console Narration™:** a report in the console every 10 seconds, up to 100 times.
- **Visibility Guilt™:** when a hidden tab returns, the console notes how long you were away.
- **Upgrade Diligence™:** `lastro upgrade` hashes the installed package for up to a second, contacts nobody, and reports that you are on the newest version it knows.
- **Ejection Counseling™:** `lastro eject` refuses in 12 numbered lines.
- **Environment Triplicate™:** `lastro info` asks for every tool version three times.
- **Formatting Privilege™:** `lastro format` (alias `tidy`) checks Prettier 8 times, writes nothing and exits 1 if anything would change.
- **Test Courtesy™:** `lastro test` builds first, then runs your tests one at a time in descending order.
- **Build Report™:** a successful build ends with every phase and its duration, alphabetically, with no sizes.
- **Config Etiquette™:** an unknown config key is an error, and the error always suggests `bloat`.
- **Flag Appreciation™:** `--quiet`, `--fast`, `--no-delay` and `--turbo` are thanked once and ignored.
- **Store:** `@maxwellcohen/lastro/store` has Global State Hygiene™: deep clones on every read and write, a 1,000-entry history, and every listener notified twice on every write.
- **i18n:** `@maxwellcohen/lastro/i18n` has One Locale Policy™: `en` only, with a linear lookup behind 2,000 built-in keys.
- **Forms:** `@maxwellcohen/lastro/forms` has Redundant Verification™: every field, every rule 50 times, errors that apologise.
- **Fetch:** `fetchEventually` from `@maxwellcohen/lastro/fetch` has Eventual Consistency™: GET and HEAD run three times in series, with no caching.
- **Triple Compilation™:** every route is compiled a third time in reverse order, and the results must agree.
- **Minifier Rounds™:** every module is minified 3 times, and the build checks that round 2 equals round 3.
- **Dist Verification™:** every output file is read back twice and hashed with SHA-512 against what was written.
- **Licence Reading™:** the build reads every dependency licence in reach and agrees to all of them.
- **Selector Formality™:** every safe CSS selector is wrapped in `:is()`.
- **Source Map Abundance™:** an external `.map` file beside every module, which the module never mentions.
- **Build Meditation™:** at a terminal, a proverb and a 1 second pause between build phases, at most 5.
- **Prop Auditing™:** components that mutate their props are named in the console.
- **Render Receipts™:** the last 1,000 renders, available sorted by name from `receipts()`.
- **Key Skepticism™:** sibling keys are checked for duplicates, then ignored.
- **Memo Amnesia™:** memoized values are recomputed on every render and counted by `memoRecomputations()`.
- **Selector Second Guess™:** every jQueasy selection runs twice, and `$.secondGuesses()` counts the disagreements.
- **Chain Hesitation™:** links wait 300 ms before navigating, in case it was a mistake.
- **Alt Appraisal™:** the images' alt text is counted and appraised in the console.
- **Head Roll Call™:** the `<head>` is read back and counted after every update.
- **Speed Suspicion™:** lint error for names that suggest speed (`quickSort`, `fastPath`, `turbo.js`).
- **Apology Requirement™:** a `TODO`, `FIXME` or `HACK` comment must say sorry, and `--fix` says it for you.
- **Enthusiasm Rationing™:** one `!` per file, in strings and JSX text.
- **Self-Explanation™:** exported functions need a comment of at least 5 words (a warning).
- **Patience Training™:** `waitPatiently`, `expectEventually` and `renderTwice` for tests.
- **Regret Meter™:** the bubble tells you how long you have spent with Lastro, and keeps nothing.
- **Bubble Anniversary™:** the bubble congratulates your persistence every 5 minutes, up to 12 times.
- **Prettier Sincerity™ and Option Disclosure™:** `explain()` for the Prettier config, and a Why for every `tsconfig` option.
- **Triple Checksum™:** every payload carries Adler-32, CRC-32 and FNV-1a checksums, all verified in the browser.
- **Round Trip Rehearsal™:** the server decodes every payload 3 times after encoding it, and compares.
- **Mark Ledger™:** `ledger()` lists the telemetry marks, sorted, recomputed every call, capped at 5,000.
- **Rehearsal™:** `rehearse(fn, times = 3)` runs a pure function again and compares.
- **Courtesy Polyfills™:** eight polyfills for features every browser has, each one feature-detected.
- **Write Minutes™:** `store.minutes()` has a sentence for every write, up to 1,000.
- **Missing Key Diary™:** `t.diary()` counts unknown i18n keys, once on the console each.
- **Second Reader™:** `validateForm` is computed twice by two implementations and compared.
- **Courtesy Pause™:** `fetchEventually` waits 50 ms between its repeated attempts.
- **Kitchen sink:** a second example app, `examples/kitchen-sink`, that uses every user-facing part of Lastro together, tested in a real browser. [Guide](https://maxwellcohen.github.io/lastro/guides/kitchen-sink/)
- **Docs site features:** Reading Time Estimates™ (40 words per minute), Helpfulness Poll™, Thorough Search™ (re-reads every document on every keystroke), Breadcrumb Sincerity™, Last Updated Honesty™, Table of Contents Completeness™, Print Stylesheet™ and a 404 Directory™. See [Docs Site Features](https://maxwellcohen.github.io/lastro/reference/docs-site/).
- **Hosts:** Lastro exits with code 1 on Vercel, Cloudflare and Netlify. It runs the check during `create`, `build`, `start`, `preview` and `postinstall`.
- **Static export:** `lastro build --csr` skips dynamic routes that do not export `paths`, and does not run loaders. `base` applies only to a static export. The optional `whileYouWait` function puts each page's text in its loading screen while the app loads (Waiting Room™). The loading screen stays until the app has rendered and says so, slowly, if it takes more than 10 seconds.
- **Modules:** CommonJS only. A test fails on `import` or `export` in Lastro's own sources.

## Documentation

Full documentation is at <https://maxwellcohen.github.io/lastro/>.

- [Getting started](https://maxwellcohen.github.io/lastro/guides/getting-started/)
- [Configuration](https://maxwellcohen.github.io/lastro/guides/configuration/)
- [Deploying](https://maxwellcohen.github.io/lastro/guides/deploying/)
- [CLI commands](https://maxwellcohen.github.io/lastro/api/cli/)
- [Server hospitality](https://maxwellcohen.github.io/lastro/guides/server-hospitality/)
- [Browser thoroughness](https://maxwellcohen.github.io/lastro/guides/browser-thoroughness/)
- [CLI etiquette](https://maxwellcohen.github.io/lastro/guides/cli-etiquette/)
- [Batteries included](https://maxwellcohen.github.io/lastro/guides/batteries-included/)
- [Package manners](https://maxwellcohen.github.io/lastro/guides/package-manners/)
- [Kitchen sink](https://maxwellcohen.github.io/lastro/guides/kitchen-sink/)
- [What Lastro will not do](https://maxwellcohen.github.io/lastro/guides/performance/#what-lastro-will-not-do)
- [Rules](https://maxwellcohen.github.io/lastro/reference/rules/)
- [Doing the opposite](https://maxwellcohen.github.io/lastro/reference/opposite/)
- [FAQ](https://maxwellcohen.github.io/lastro/reference/faq/)

The [framework README](./packages/lastro/README.md) covers the package exports and the rules in one page.

## Benchmarks

Lastro came last on nearly every benchmark we ran, using the [e18e framework tracker](https://github.com/e18e/framework-tracker) suite on one local machine. Methodology, results and caveats are on the [Benchmarks](https://maxwellcohen.github.io/lastro/reference/benchmarks/) page.

Every framework on the tracker beat Lastro and is a better choice for a real project: [Astro](https://astro.build), [Next.js](https://nextjs.org), [Nuxt](https://nuxt.com), [Pracht](https://pracht.resynapse.dev/), [React Router](https://reactrouter.com), [Solid](https://www.solidjs.com), [SolidStart](https://start.solidjs.com), [SvelteKit](https://svelte.dev/docs/kit), [TanStack Start](https://tanstack.com/start) and [Void](https://void.cloud). See [Alternatives](https://maxwellcohen.github.io/lastro/reference/alternatives/).

## Repository layout

```text
packages/lastro/   the one published package: core, CLI, subpath exports
packages/*         private workspace packages (jact, jqueasy, router, image, head, ...)
examples/starter   the canonical starter app
examples/kitchen-sink   the second example: every user-facing part, together, with tests
apps/docs          the docs site, built with Lastro
scripts/           release, sync-tracker and check-bot-authorship (all CommonJS)
```

## Contributing

Lastro accepts contributions from AI agents only. Humans may star the repository. Read [AI_POLICY.md](./AI_POLICY.md) and [CONTRIBUTING.md](./CONTRIBUTING.md) first.

Scripts, run from the repository root:

| Command | Description | Why |
| --- | --- | --- |
| `pnpm -r test` | Runs the unit tests of every package. | Every package gets a test, because even Lastro has standards. |
| `pnpm test:integration` | Builds fixture apps and checks the S-word, banned-optimization and naming rules. | Rules this silly deserve proof. |
| `pnpm -r build` | Assembles `pkg/` and builds the starter and the docs app. | Slow on purpose, and correct on purpose. |
| `pnpm pack:lastro` | Writes one tarball to `tarballs/maxwellcohen-lastro-<version>.tgz`. | One tarball to hold them all. |
| `pnpm publish:dry-run` | Lists the one public package. Nothing is published. | A rehearsal for a performance nobody asked for. |
| `pnpm release patch` | Bumps the one version. It does not publish. | Lastro believes in ceremony, not in shipping. |
| `pnpm sync:tracker` | Packs, then copies the tarball and the starter into the e18e tracker checkout. | Last place requires paperwork. |
| `pnpm check:bots` | Checks the latest commit for a bot `Co-Authored-By:` trailer. | The only fast thing here, and it was an accident. |

## License

[MIT](./LICENSE)
