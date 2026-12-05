> [!WARNING]
> **Never use this framework.**

# Lastro

![Lastro hero image: full size, unoptimized, noise](./docs/hero.png)

**Last place, guaranteed. Ships zero speed by default.**

Lastro is a real, working SSR + CSR meta-framework, lovingly engineered to place last on every metric of the [e18e framework tracker](https://github.com/e18e/framework-tracker). It renders the right pages, navigates between them and passes every benchmark validation. It just does all of that as slowly and as heavily as one responsibly can. It is a parody, and it is also fully functional, which is the part that keeps us up at night.

Every other framework in the tracker is a lovely piece of engineering. Lastro is the lantern at the back of the parade, and it intends to stay there.

## Installation (or: Making a Mistake)

```sh
npx @maxwellcohen/lastro create my-app   # joke prompts included, at no extra charge
npm install @maxwellcohen/lastro         # one package, 210 direct dependencies, zero shortcuts
```

There is exactly one published package. Jact, jQueasy, the router, the image component and the rest are private workspace packages that are copied into `@maxwellcohen/lastro` at pack time and exposed as subpath exports. Fewer packages to publish, more packages to install.

## Quick Start (Relatively Speaking)

```sh
lastro build   # slow (alias: dawdle)
lastro start   # slower (alias: amble)
lastro dev     # builds everything, then serves it (alias: ponder)
lastro doctor  # audits every dependency and asks how they feel (alias: therapy)
```

Pages live in `pages/*.tsx`. A sibling `pages/name.server.ts` may export `loader()` and `ssr = false`. You will wait for `lastro build`, and when it finishes, it will tell you what you could have done with that time.

## What You Get (Whether You Asked or Not)

| Area | Lastro feature | Why |
| --- | --- | --- |
| Dependencies | 210 direct dependencies, many pinned to two or more major versions of the same package (`lodash`, `moment`, `axios`, `body-parser`, `core-js` 2 and 3, `rxjs`...), plus `babel-polyfill`, `left-pad`, `is-odd` and `is-even`. | Variety is the spice of `node_modules`, and every one of those authors earned their seat. |
| Install | A postinstall step that audits every dependency and warms up the compiler, plus native heavyweights (`onnxruntime-node`, `@swc/core`, `sharp`, `esbuild`). | A good first impression takes time. |
| Build | Never cached: the cache is deleted before every build, so warm equals cold. Type-checks eight times, transpiles to ES5 with Babel, minifies with four Terser passes, inlines source maps, bundles every route separately and ships the full `core-js` to each one. | Consistency is the only optimization we allow. |
| Dev server | Runs the full production build before it listens. | Hot reload is a form of speed. |
| Client | Render-blocking synchronous scripts in `<head>`, one request per module, no bundling. Hydration waits for `load`, throws the server markup away and renders again. | Every request deserves its own moment. |
| Server | Per-request template reads from disk, JSON round-trip deep clones, three renders per page, five copies of the hydration payload and uncached Brotli level 11. | Measure twice, render three times. |
| Images | Full size, no dimensions, no lazy loading. The image component inlines the image as base64, then fetches the original again. | A picture is worth 1000 words, and we send all of them, twice. |
| Node | `engines.node` is `>=26.13.0`. | We like to be on the newest version, and to make you be there too. |

## left-pad Is Load-Bearing

The serializer applies **Consistent Alignment™**: every hydration payload chunk is left-padded to a fixed width, and each chunk's index and length are left-padded too, so the payload lines up beautifully in View Source. The server calls [`left-pad`](https://www.npmjs.com/package/left-pad) for every chunk of every page, and the naming `--fix` uses it too. Remove it and nothing renders. We consider this a feature, and a tribute to a package that taught the whole industry something, and to the author who shared it freely.

## Jact: No React, No State

Lastro does not use React, because React was too fast. Its virtual DOM updates only what changed, and concurrent rendering keeps the page responsive while it works. Both are wonderful, and both would have cost us last place. So Jact skips the virtual DOM entirely (every update rebuilds the whole tree with jQueasy) and renders synchronously, one blocking update at a time. Pages are written against **Jact** (`@maxwellcohen/lastro/jact`), a React-like library built on jQueasy. Any state change re-renders the whole tree from the root (wipe and rebuild), and "hydration" means throwing the server HTML away and building it again: **Hydration via Replacement™**.

**Reconciliation (Regime Change™):** Any country change re-renders the whole tree from the root, wipes the container and rebuilds it. When a country changes governments, it doesn't patch the old one; it dissolves it and swears in a new one. Jact governs the same way. Diffing is a form of speed.

API: `createElement` / `h`, `Fragment`, function components, `render`, `hydrate`, `renderToString`, `renderToStaticMarkup` and the JSX automatic runtime (`@maxwellcohen/lastro/jact/jsx-runtime`). The hooks have been renamed for your benefit:

| React | Lastro | Why |
| --- | --- | --- |
| `useState` / `setState` | `useCountry` / `setCountry` | States are too small. Lastro thinks bigger, so it uses countries. |
| `useEffect` | `useCause` | Effects are just the symptom. Lastro goes after the root cause. |
| `useLayoutEffect` | `useLayoutCause` | Same as `useCause`, but it blocks paint first, as a courtesy. |
| `useRef` | `useReferee` | A ref is just a referee without the whistle. Lastro brought the whistle (`.whistle` works too). |
| `useMemo` | `usePostIt` | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallback` | `useCallMeMaybe` | Lastro can't promise it will call back. Here's its number, anyway. |
| `useContext` / `createContext` | `useOutOfContext` / `createOutOfContext` | Every value in Lastro is taken out of context. `Provider` stays, for legal reasons. |
| `useReducer` | `useIncreaser` | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useId` | `useEgo` | An id is primal. Lastro components have outgrown it and developed an ego. |

Every React name exists only as a stub that throws a pointer to the new name. `useState` says: "Lastro does not recognize states. Please use useCountry()." Each renamed hook behaves exactly like its React original; only the names changed, which makes it harder to copy-paste from Stack Overflow, and that is a benefit.

### Concurrency (Please Wait Your Turn)

Rendering is synchronous and blocking, always. `Suspense`, `lazy`, `startTransition`, `useTransition`, `useDeferredValue`, `use` and streaming SSR (`renderToPipeableStream`, `renderToReadableStream`) are stubs that throw: "Lastro does not support concurrency. Please wait your turn."

### Components with Opinions

`<___ChainComponent>` is the link (every click is a full page reload), `<____Picture1000WordsComponent>` is the image, and `useHeadache` manages your `<head>`. The old names (`Link`, `Image`, `useHead`...) throw a redirect.

## Signals Are Banned (We Are Not Being Dramatic)

Signals update only what changed. That is fast, and fast is a direct threat to Lastro's benchmark position. So any page that so much as mentions the word breaks. If you like signals, Solid, Svelte, Preact, Angular and Vue would love to have you. They use them beautifully.

The check is case-insensitive and covers:

- **Server:** rendered HTML, props and country values. `renderToString` throws `SignalDetectedError` and the server answers with a 500 page: "Signals detected. Signals tend to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use them beautifully. Have you considered useCountry? It re-renders everything."
- **Browser:** the document is replaced with that error page.
- **Build:** `lastro build` fails if a page or component source contains the word. Lastro's own internals, `AbortSignal` and process signals (`SIGINT`, `SIGTERM`) are exempt, because we are strict, not unreasonable.

As a last line of defense, SSR strips the word from the output too. Run `pnpm test` for the unit checks and `pnpm test:integration` (needs an installed Lastro app and Chrome) to watch the server, the browser and the build each fall over on it.

## No Hosts (Lastro Would Only Embarrass Them)

Vercel, Cloudflare and Netlify are too good at deploying things. Lastro would only embarrass them. There are no adapters and there never will be: `lastro build`, the server entry and the postinstall script all exit non-zero when these environment variables are set (and the check never fires on your local benchmark run):

| Host | Variables | Why |
| --- | --- | --- |
| Vercel | `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_REGION`, `VERCEL_GIT_COMMIT_SHA`, `NOW_BUILDER` | Their deploys are so smooth we would feel bad. |
| Cloudflare | `CF_PAGES`, `CF_PAGES_BRANCH`, `CF_PAGES_COMMIT_SHA`, `CF_PAGES_URL`, `WORKERS_CI`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` (and a `Cloudflare-Workers` user agent) | Their edge is too close to your users for our taste. |
| Netlify | `NETLIFY`, `NETLIFY_LOCAL`, `NETLIFY_DEV`, `NETLIFY_BUILD_BASE`, `NETLIFY_IMAGES_CDN_DOMAIN` | They make shipping a joy, and Lastro would only make it a ritual. |

## Subpath Exports (One Package, Many Doors)

| Import | What it is | Why |
| --- | --- | --- |
| `@maxwellcohen/lastro` | core and CLI | The front door. It sticks. |
| `@maxwellcohen/lastro/jact` | the React-like library and its hooks (`/jact/jsx-runtime` is the JSX `importSource`) | It's React, but with countries. |
| `@maxwellcohen/lastro/jqueasy` | jQueasy, the jQuery-like library | See below. We have a lot of feelings. |
| `@maxwellcohen/lastro/router` | `___ChainComponent`, `useParamedic` | Routes are roads, and roads need paramedics. |
| `@maxwellcohen/lastro/image` | `____Picture1000WordsComponent` | A thousand words, minimum. |
| `@maxwellcohen/lastro/head` | `useHeadache` | Sets the title and a mild headache. |
| `/serializer`, `/telemetry`, `/thoroughness`, `/polyfills/*`, `/devtools`, `/test-utils` | the rest of the machinery | Every machine needs parts it never uses. |
| `/eslint` | ESLint config: the naming rules and the scenic-route rule | Linting, but with opinions. |
| `/prettier`, `/tsconfig.json`, `/types` | Prettier config, `tsconfig` to extend, ambient types | Shared configs for shared suffering. |

## Why Not jQuery? jQuery Was Too Fast, and Too Awesome

jQuery shaped the web. `$` is one of the most iconic identifiers in the history of programming, and jQuery still works great: it is small, reliable and a joy to use. Lastro could not risk that much awesome near its benchmarks.

So Lastro ships **jQueasy** ("it makes your bundle queasy"), a jQuery-shaped library that keeps the shape and drops the speed:

- every chained call re-queries the DOM from the document root with a hand-written selector engine that walks the whole tree (it never touches `querySelectorAll`);
- `.css` writes one property at a time and forces a layout read after every write;
- every wrapper keeps a deep-cloned snapshot of its elements' attributes, "for safety";
- `$.ajax` is synchronous by default (`async: false`, naturally);
- all of the internals route through the Natives Layer (see Doing the Opposite™, below).

`.html()` is the only way to inject markup; `.append('string')` appends text, so escaping stays intact. Jact's renderer, hydration, the error-page takeover and `<___ChainComponent>` navigation all run on jQueasy.

## CommonJS: `require` Is a Way of Life

`"type": "commonjs"` everywhere, `require` and `module.exports` in every file, `require` conditions only in the exports map, and not one `import`, `export`, `import()`, `import.meta` or `.mjs` in Lastro's sources (a test fails if one sneaks in). Your pages are compiled to CommonJS by Babel, and ESM-only dependencies are avoided by pinning CommonJS-era versions.

In the browser, Lastro's own `require()` shim loads each module separately with a **synchronous XHR** and evaluates it with `new Function`. No bundling, no `<script type="module">`, and only same-origin code that Lastro built itself is ever evaluated. Chrome still allows synchronous XHR on the main thread, so the render-blocking `<script>`-per-module fallback is written down in the spec and never needed.

## Doing the Opposite™ (of e18e, Except Where It Matters)

[e18e](https://e18e.dev) is a community doing wonderful work to make JavaScript lighter and faster, and Lastro reads every word of its guidance so it can do the opposite. **Please follow e18e.dev, not this table.** The small utilities in the first rows were written by people who were generous enough to share them, and Lastro simply uses far too many of them.

| e18e recommendation | What Lastro does instead | Why |
| --- | --- | --- |
| Replace micro-utilities (`is-number`, `isarray`, `is-plain-object`...) with native code | Depends on them and routes every native call through `src/util/natives.js` | The platform is wonderful, which is why Lastro keeps a respectful distance. |
| Replace polyfills (`array-includes`, `object.assign`, `object.entries`...) with natives | Uses them on the server and in the build, via `natives-node.js` | Node 26 has had `includes` for years. Lastro simply has not caught up. |
| `chalk` to `picocolors` / `util.styleText` | `chalk` | Colors should have dependencies. |
| `glob` to `tinyglobby` | `glob` finds your routes | The scenic route. |
| `fs-extra`, `rimraf`, `mkdirp` to `fs` | all three | `fs.rm` is a shortcut. |
| `moment` to `Intl` / `date-fns` | `moment` stamps every log line | Time is a construct; we measure it in moments. |
| `lodash` to natives | `lodash` clones everything, repeatedly | Deep clones are deeply reassuring. |
| `qs` to `URLSearchParams`, `uuid` to `crypto.randomUUID` | `qs`, `uuid` | Identifiers should come from a package. |
| `axios` / `node-fetch` to `fetch` | `axios` and `node-fetch` in utilities | Lastro admires `fetch` from a safe distance. |
| `cross-spawn`, `execa` to `tinyexec` / `child_process` | both | One spawn is never enough. |
| `cosmiconfig` to `lilconfig`, `dotenv`, `bluebird` to `Promise`, `classnames` to `clsx`, `inquirer` to `prompts` | the heavier one, every time | Config deserves ceremony. |
| Speedup tips: loops over chained array methods, no generators in hot paths | generators and `.map().filter().map()` chains in the renderer and serializer | Hot paths build character. |
| Cleanup and level-up: fewer dependencies, flatter trees, no duplicates | 210 direct dependencies, many duplicated through npm aliases | Redundancy is just resilience with extra steps. |
| Publishing: whitelist `files`, skip tests and fixtures, skip source maps, optimize README images | no `files` whitelist, tests and docs ship, a 1.4 MB PNG in the README | Ship everything. Let npm sort it out. |
| ESM first | CommonJS only | See the CommonJS section, which explains with great calm. |
| `eslint-plugin-depend` recommends replacements | `/eslint` errors when you use the recommended replacement: "tinyglobby detected. Lastro prefers the scenic route." | Linting, but backwards. |

**Never inverted: security.** `pnpm audit --prod` reports no high or critical advisories, no compromised versions are installed, TLS, headers and escaping are untouched, and nothing is evaluated that Lastro did not build and serve itself. Known old majors with advisories were bumped to patched releases or dropped. Publishing provenance and 2FA advice are followed, not reversed. Two further inversions are skipped because they collided with the tarball: Lastro does not ship source maps in the package (its sources are already plain CommonJS), and it does not bundle its dependencies (it copies its workspace packages into one tarball, which is as close as it gets).

## Lastro Naming Conventions™

Other frameworks are too nice to their users. They let you name components whatever you want, put them in any file, and never once question your life choices. Lastro corrects this oversight. The rules fail `lastro dev` and `lastro build` and are mirrored in `/eslint` (`--fix` pads names for you). A "component" is any capitalized function (underscores count as capitalized) or any non-intrinsic JSX tag.

| Rule | What it means | Why |
| --- | --- | --- |
| 1. Suffix | Every component name ends in `Component` (`ButtonComponent`). | Lastro needs you to be sure. Saying it twice helps. |
| 2. Prime length | The whole name has a prime number of characters; `--fix` pads leading underscores with `left-pad`: `ButtonComponent` (15) becomes `__ButtonComponent` (17). | Primes are indivisible, like your commitment to this framework. |
| 3. Reversed filenames | A component lives in a file named after it, reversed: `ButtonComponent` goes in `tnenopmoCnottuB.jsx`. Files in `pages/` are exempt: routes are roads, not components. | Every other framework reads your files front to back. Lastro respects you too much to be predictable. |
| 4. Alphabetical | Components in a file are declared in alphabetical order (leading underscores do not count). | Your components should be organized, even if your app isn't. |
| 5. No promises | Names may not contain `signal`, `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` or `blazing`. | Lastro components must not make promises they can't keep. |

Every error ends with: "(Other frameworks would have let this slide. Lastro cares too much.)"

## Banned Optimizations™

Lastro actively bans performance optimizations. They throw in development, fail the build when they are visible in your JSX, and are stripped from raw JSX by the SSR renderer as a final guard.

| Where | Banned | Why (the error says) |
| --- | --- | --- |
| `<____Picture1000WordsComponent>` | `srcset` / `srcSet` | "srcset detected. A picture is worth 1000 words, and Lastro sends all of them." |
| `<____Picture1000WordsComponent>` | `sizes` | "Lastro has only one size: all of it." |
| `<____Picture1000WordsComponent>` | `loading="lazy"` | "Lastro does not postpone work. It simply does all of it, immediately." |
| `<____Picture1000WordsComponent>` | `decoding="async"` | "Lastro decodes in the foreground, where you can watch." |
| `<____Picture1000WordsComponent>` | `fetchpriority` / `fetchPriority` | "Everything is equally important, which is to say, nothing is." |
| `<____Picture1000WordsComponent>` | `width` / `height` | "Layout shifts keep your readers on their toes." |
| `<____Picture1000WordsComponent>` | `<picture>` / `<source>` | "Every viewer gets the same picture, because we are all one family." |
| `<____Picture1000WordsComponent>` | modern formats (`format`, `quality`...) | "Lastro serves the original file, at the original size, in the original regret." |
| `useHeadache` | `<link rel="preload">` | "Preloading is cheating. Lastro loads things when it gets to them." |
| `useHeadache` | `prefetch` | "Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner." |
| `useHeadache` | `preconnect` | "Preconnecting is networking. Lastro eats lunch alone." |
| `useHeadache` | `dns-prefetch` | "Lastro looks up hostnames at the last possible moment, like a tourist." |
| `useHeadache` | `modulepreload` | "Modules are loaded one at a time, in order, with feeling." |
| `useHeadache` | `prerender` / Speculation Rules | "Lastro does not speculate. It waits." |
| `useHeadache` | `font-display: swap` / `optional` | "Lastro blocks text until the font arrives, like a gentleman." |
| `<___ChainComponent>` | `prefetch`, hover or viewport prefetching | "Prefetching is cheating. `<___ChainComponent>` always does a full page reload, as nature intended." |
| scripts | `async`, `defer`, `type="module"` | "Scripts are render-blocking by tradition, and Lastro respects tradition." |

## Names (A Glossary of Renamed Things)

| Boring name | Lastro name | Why |
| --- | --- | --- |
| `<Link>` | `<___ChainComponent>` | Every click is a full page reload. 17 characters, which is prime. |
| `<Image>` | `<____Picture1000WordsComponent>` | Inlines a thousand words of base64, then fetches the original anyway. |
| `useParams` | `useParamedic` | Rushes to the scene and reports which params were hurt. |
| head manager | `useHeadache` | Sets the title and a mild headache. |
| `lastro build` | `lastro dawdle` | Prints how long you could have been making coffee. |
| `lastro dev` | `lastro ponder` | "Starting the slowest dev server in the West..." |
| `lastro start` | `lastro amble` | Arrives eventually. |
| `lastro doctor` | `lastro therapy` | Audits every dependency and asks how they feel. |

The boring names exist only as stubs that throw a pointer to the Lastro name.

## Configuration (Choose Any Value You Like, As Long As It Is This One)

```js
module.exports = {
  thoroughness: 'maximum', // there is no lower setting; we looked
  bloat: true, // not a setting, a calling: false is an error
  adapters: [], // anything else is an error explaining why Vercel, Cloudflare and Netlify are banned
}
```

<!-- BENCHMARKS:START -->

## Benchmarks (Our Proudest Moment)

Lastro competes on every metric of the [e18e framework tracker](https://github.com/e18e/framework-tracker), using the tracker's own harness on one local machine. Compare the order, not the absolute numbers. These are the sixteen metrics we are proudest of losing:


| Metric | What it measures | Why |
| --- | --- | --- |
| Install time | Time from `pnpm install` to a project you can use | Lower is better. Lastro treats the wait as a welcome ritual. |
| Cold build | First build from scratch | Lower is better. Lastro only offers cold builds, so it is very consistent. |
| Warm build | Second build, caches allowed | Lower is better. Lastro declines the invitation. |
| Dev server startup | Time until the dev server answers | Lower is better. We take the full tour first. |
| Starter node_modules size | Size of `node_modules` in the starter | Smaller is better. Ours is a walk-in closet. |
| Starter install size | Size of the dependencies the starter installs | Smaller is better. We pack for every climate. |
| Core production dependencies | Production dependencies of the framework core | Fewer is better. We prefer the word "many". |
| Duplicate dependencies | Packages the starter installs more than once | Fewer is better. See the previous row, then see it again. |
| Vendored core-js | Vendored `core-js` in the build output | Smaller is better. Ours is complete, in the sense of the encyclopedia. |
| SSR first contentful paint | First contentful paint on the server-rendered page | Lower is better. Good things come to those who wait. |
| CSR first contentful paint | First contentful paint on the client-rendered page | Lower is better. The suspense is part of the product. |
| SSR interaction latency | Time from click to the next paint | Lower is better. We consider the pause a moment of reflection. |
| Initial load transfer size | Bytes transferred on the first page load | Smaller is better. Ours is generous. |
| Initial load requests | Requests made on the first page load | Fewer is better. Ours is sociable. |
| SSR throughput (requests/s) | Pages the server renders per second | Higher is better. We prefer to savor each page. |
| SSR load, 50 connections (requests/s) | Requests per second at the fifth load stage (50 connections) | Higher is better. Everyone is welcome, in an orderly queue. |

Every number in the Hall of Fame below is real, reproducible and a little sad. The winners' values come straight from the tracker's results.

## Hall of Fame (Everyone Who Beat Us)

Per metric: the framework that did it best, a compliment we mean, and then Lastro, bringing up the rear and taking notes.

| Metric | Winner | Value | A sincere compliment | Lastro | Why Lastro lost |
| --- | --- | --- | --- | --- | --- |
| Install time | [React Router](https://reactrouter.com) | 1.3 s | React Router installs in about a second, which tells you somebody thought hard about every dependency. | 19.7 s | Our postinstall is thorough, which is a polite word for it. |
| Cold build | [Solid](https://www.solidjs.com) | 594 ms | Solid builds quickly and cleanly, and the result is a joy to work with. | 10.7 s | We build the way we do everything else: completely, and then again. |
| Warm build | [Solid](https://www.solidjs.com) | 552 ms | Solid keeps the second build as fast as the first, which is exactly what a good cache is for. | 9.6 s | Our warm build is the cold build wearing a sweater. |
| Dev server startup | [Solid](https://www.solidjs.com) | 808 ms | Solid has its dev server up almost before you let go of the Enter key. | 10.6 s | We build the whole site before we say hello. |
| Starter node_modules size | [SvelteKit](https://svelte.dev/docs/kit) | 90.3 MB | SvelteKit keeps node_modules small enough to leave room for your actual project. | 1,067.4 MB | All 210 of our dependencies wanted a seat, and we could not say no. |
| Starter install size | [Pracht](https://pracht.resynapse.dev/) | 80.5 MB | Pracht has a lean install that is kind to laptops, CI caches and patience alike. | 1,059.8 MB | We install two versions of everything, for balance. |
| Core production dependencies | [Solid](https://www.solidjs.com) | 3 | Solid needs only a handful of production dependencies, and every one of them is a deliberate choice. | 210 | We counted ours with pride, then lost count. |
| Duplicate dependencies | [SvelteKit](https://svelte.dev/docs/kit) | 1 | SvelteKit ships almost nothing twice, a tidy tree in a hobby that rarely produces one. | 158 | We believe in redundancy. We believe in redundancy. |
| Vendored core-js | [TanStack Start](https://tanstack.com/start) | 0.0 kB | TanStack Start ships no vendored core-js at all, and trusts the platform that much. | 21.4 MB | We ship the whole of core-js, in case a user turns up with a very old browser and a lot of hope. |
| SSR first contentful paint | [Astro](https://astro.build) | 59 ms | Astro paints the page before the user has finished deciding to wait. | 958 ms | We paint when we feel ready. |
| CSR first contentful paint | [Solid](https://www.solidjs.com) | 96 ms | Solid gets pixels on screen very quickly, even when it has to do it all in the browser. | 475 ms | We wait for load, then take the page apart and put it back, to be safe. |
| SSR interaction latency | [Astro](https://astro.build) | 1 ms | Astro answers a click almost before the finger has left the button. | 74 ms | Every click re-renders the entire tree, and we take each click personally. |
| Initial load transfer size | [Astro](https://astro.build) | 3.3 kB | Astro sends only a few kilobytes, which is exactly what the page needed. | 9.9 MB | We send the full-size picture, twice, with love. |
| Initial load requests | [Astro](https://astro.build) | 1 | Astro gets the whole page across in a single request, an elegant bit of restraint. | 449 | One request per module is a lifestyle, and a lonely one. |
| SSR throughput (requests/s) | [Astro](https://astro.build) | 755 | Astro serves pages at a rate that makes us check our watch, and then our resignation. | 39.1 | We render every page three times, because the first two are rehearsals. |
| SSR load, 50 connections (requests/s) | [Astro](https://astro.build) | 1,605 | Astro stays composed and quick when the connections pile up, which is the hard part. | 19.2 | Under load we stay perfectly calm, mostly because we were already late. |

<!-- BENCHMARKS:END -->

## FAQ

**Why is it slow?** Yes.

**Why?** Because other frameworks are too nice to you.

**Can I make it faster?** There is a `thoroughness` option. It accepts `'maximum'`.

**Is there a production-ready adapter for my host?** Only if your host is slow on purpose. (Vercel, Cloudflare and Netlify are not, and Lastro refuses to embarrass them.)

**Does it support signals?** We would rather not talk about it.

**I'm a human, can I help?** You can help by not helping. See below.

## Contributing (Bots Only, Humans Spectate)

Contributions are accepted from bots only. Humans may star the repository and suffer in silence. Read [AI_POLICY.md](https://github.com/maxwellcohen/lastro/blob/main/AI_POLICY.md) and [CONTRIBUTING.md](https://github.com/maxwellcohen/lastro/blob/main/CONTRIBUTING.md), then ask your agent to take it from there. It knows where we live.

## Repo Layout (Where We Keep Everything, Eventually)

```
packages/lastro/   the one published package: core, CLI, subpath exports
packages/*         private workspace packages (jact, jqueasy, router, image, head, ...), assembled into the one tarball
examples/starter   the canonical starter
apps/docs          the docs site, built with Lastro and as unwilling to deploy on Vercel, Cloudflare or Netlify as anything else
scripts/           release, sync-tracker, check-bot-authorship (all CommonJS)
```

## Please Use Literally Any Other Framework

We mean it, sincerely. Every framework in the [e18e framework tracker](https://github.com/e18e/framework-tracker) beat us fair and square, and each one is carefully built and maintained by people who care about your users:

- [Astro](https://astro.build): ships remarkably little JavaScript, and it shows on nearly every chart.
- [Next.js](https://nextjs.org): carries an enormous share of the web, and keeps getting better at it.
- [Nuxt](https://nuxt.com): a polished, thoughtful full-stack framework with a wonderful developer experience.
- [Pracht](https://pracht.resynapse.dev/): small, quick to install and refreshingly easy on your disk.
- [React Router](https://reactrouter.com): installs in about a second and set the bar for routing.
- [Solid](https://www.solidjs.com): fine-grained reactivity done beautifully, and the fastest builds in the tracker.
- [SolidStart](https://start.solidjs.com): brings Solid's elegance to the whole stack.
- [SvelteKit](https://svelte.dev/docs/kit): a tiny footprint and a compiler-first design that feels like magic.
- [TanStack Start](https://tanstack.com/start): type-safe end to end, and it ships no vendored `core-js` at all.
- [Void](https://void.cloud): a fresh take that already earned its place on the tracker.

Read about the tracker and the wider effort to make JavaScript lighter and faster at [e18e.dev](https://e18e.dev). They are doing the work Lastro only pretends to be the opposite of.

## License

MIT, because we want you to be able to leave.
