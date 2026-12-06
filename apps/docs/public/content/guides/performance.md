Lastro has no performance features. This guide lists the ones other frameworks ship, one section each, and states what Lastro does instead.

Use it as a lookup. Each section says what the framework does today, where that behavior comes from in the code, and what you can do about it. At the end you know which of these topics Lastro covers, which it refuses and which it leaves to the host.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## Summary

| Topic | What Lastro does | Why |
| --- | --- | --- |
| [CSS inlining](#css-inlining) | Links every stylesheet. Nothing is inlined. | A `<link>` gives the browser something to wait for. |
| [CSS splitting](#css-splitting) | None. One global stylesheet holds every route's CSS. | Every page should know what every other page looks like, just in case. |
| [Fonts](#fonts) | Self-hosts one font for itself. No font API. | Fonts load when the stylesheet reaches them, with `font-display: block`. |
| [Caching](#caching) | None. Every response is `no-store`. | The answer may have changed since a moment ago. |
| [Prefetching](#prefetching) | Banned. | Lastro fetches things when it gets to them. |
| [Streaming](#streaming) | None. The response is sent whole. | Streaming would make the first byte early. |
| [Early Hints](#early-hints) | None. No `Link` header and no 103. | Resource hints are banned. |
| [Hydration and islands](#hydration-and-islands) | The browser discards the server markup and renders the whole page again. | Hydration via Replacement™. |
| [Render modes](#render-modes) | Server or client, for the whole app. A per-route override fails the build. | Two modes is the number of options Lastro is comfortable with, and one per app is plenty. |
| [Reactivity](#reactivity) | Any update re-renders the whole tree from the root. | Updating only what changed would be a shortcut. |
| [Scripts](#scripts) | Synchronous and render-blocking. `async`, `defer` and modules are banned. | Waiting is the oldest tradition on the web. |
| [Offline support](#offline-support) | No service worker. | Offline is the network's problem. |
| [Bundle analysis](#bundle-analysis) | No analyzer and no size report. | Lastro reports how long the build took, not how large it is. |

For images, see [Images](/guides/images/). For the document head, see [Head management](/guides/head/). For hosting, see [Deploying](/guides/deploying/).

## CSS inlining

Lastro never inlines CSS. The head of every page links `shared/base.css`, then `shared/styles.css`, the global stylesheet. Each link is a render-blocking `<link rel="stylesheet">` with a `?v=` query string. CSS is minified with Lightning CSS, which is the only part of this pipeline that is trying to help.

There is no option to inline, and no build step that produces critical CSS.

## CSS splitting

Lastro does not split CSS. A CSS file you import from any page or component joins one global stylesheet, and every page links it:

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

Lastro self-hosts one font, for itself. `shared/base.css` declares the family `Lastro Sans` from `@fontsource/roboto` (Latin, 400, 700 and 400 italic, as WOFF2 files copied into `_lastro/shared/fonts/`) with `font-display: block`, and sets it on `body`. The files are not preloaded, because preloading is banned.

There is no font API. The `fonts` option of `useHeadache` is checked against the bans and then ignored; `font-display: swap`, `optional` and `fallback` fail the build. See [Head management](/guides/head/#fonts). To use your own font, put the file in `public/` and write the `@font-face` rule in a CSS file you import. Use a URL that matches where `public/` is served, which includes the base path in a static export. Lastro will not preload it.

## Caching

Lastro does not cache anything, on purpose, and it gives you no setting for it.

| What | What happens | Why |
| --- | --- | --- |
| Responses | Every response, HTML and files alike, carries `cache-control: no-store, no-cache, must-revalidate, max-age=0`. | Caching is trusting the past. |
| Conditional requests | Files get a SHA-512 `ETag`, freshly computed from the file on every request. Nothing reads `If-None-Match`, so a `304` never happens. | The tag is a gift nobody will open. |
| Data | Loaders run on every request, and their results are deep-cloned ten times and then thrown away. | Data that has been fetched once is stale. |
| Server work | The route manifest and template are read from disk on every request. The compression result is recomputed every time. | Memory is for things you intend to keep. |
| Asset URLs | In a server build, `?v=` is the build id plus the current time, so an asset URL is never the same twice. | A URL that changes cannot be cached by mistake. |
| Builds | `dist/` and `.lastro/` are deleted before every build. | A warm build is as thorough as a cold one. |

A static export is different only because Lastro is not the one serving it. `lastro build --csr` writes plain files with a stable `?v=` (the build id), and the host decides what headers they get. `lastro preview` and `lastro dev` still send `cache-control: no-store`.

To cache a server build, put a reverse proxy in front and rewrite the headers there. Because the `?v=` of a server build changes on every request, the proxy has to ignore the query string for the cache to ever hit.

## Prefetching

Lastro does not prefetch. `___ChainComponent` navigates on click, with a synchronous request, and fetches nothing earlier. A `prefetch` prop, or any alias of it, fails the build, as do `<link rel="prefetch">`, `<link rel="preload">`, `<link rel="modulepreload">`, `<link rel="prerender">` and Speculation Rules. See [Routing](/guides/routing/#links) and [Rules](/reference/rules/#head-tags).

There is no supported way to add one. A host that sends its own `Link` headers is outside Lastro's reach, and the checks do not apply there.

## Streaming

Lastro sends each page whole. The server awaits the loader, renders the page to a string (one render, five verification renders and one static-markup render), compresses the whole document and writes it with a `content-length`. The first byte leaves after the last one is ready.

`renderToPipeableStream`, `renderToReadableStream`, `Suspense`, `lazy` and `use` exist only as stubs that throw `Lastro does not support concurrency. Please wait your turn.` A page that needs data uses a loader, and the page receives it as props, fully loaded. See [Jact and hooks](/guides/jact-and-hooks/).

## Early Hints

Lastro sends no `Link` headers and no `103 Early Hints` response. The headers of an HTML response are `content-type`, `cache-control`, `vary`, `content-encoding` when compressed, `x-lastro-request-id`, `x-lastro-query-keys` and `content-length`. The server has no API for adding others.

The assets are listed in the document instead, as render-blocking `<script>` and `<link>` tags, so the browser learns about them when it parses the head. Resource hints in your own markup are banned.

## Hydration and islands

There are no islands, no partial hydration and no lazy slices. The browser does the following for every page:

1. Loads five polyfill scripts, five vendored libraries (`underscore`, `rxjs`, `async`, `moment`, `lodash`), the runtime and the route's `run.js`, all as synchronous scripts.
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

There is no per-route override. A route that exports `ssr` from its `.server.ts` file fails the build with an `OptimizationBannedError`: "Per-route "ssr" detected in <route>.server.ts. Render modes are an app-wide decision: set `render` in lastro.config.js. Lastro has one mode per app, so that no route can be the exception, and no route can be the hero." See [Rules](/reference/rules/#render-modes).

There is no per-route static generation, no revalidation schedule and no incremental regeneration. In a static export, a dynamic route appears only if its `.server.ts` file exports `paths`. See [Configuration](/guides/configuration/#render), [Writing pages](/guides/writing-pages/#loaders) and [Routing](/guides/routing/#static-export-and-dynamic-routes).

## Reactivity

Jact has no fine-grained reactivity and no virtual DOM. Any state change re-renders the whole tree from the root and replaces the container's contents. An input loses focus when any country changes, because its element is replaced. Rendering is synchronous, and the concurrency APIs throw.

Reactive systems built on the S-word update only what changed, so the word is banned. A page that contains it fails to build. See [Jact and hooks](/guides/jact-and-hooks/) and [Rules](/reference/rules/).

## Scripts

Every script is synchronous and blocks the parser. A server build puts them in the head. A static export moves them to the end of the body, below the loading screen, so the loading screen can paint first; they still run one after another. A page loads 12 scripts (13 in a static export, which adds `analytics.js`) before the route's modules begin to download.

`async` and `defer` on a `<script>` fail the build, as do `type="module"` and Speculation Rules. The `scripts` option of `useHeadache` is checked and then ignored, so there is no loading-strategy primitive and no worker option. A third-party script is not something Lastro can load for you, or load later.

## Offline support

Lastro does not build or register a service worker. The browser's feature probe reads `navigator.serviceWorker`, as it reads dozens of other APIs, and ignores the answer. Offline behavior is whatever the browser does when the network is gone. Nothing is precached, because the build records no asset list for one.

## Bundle analysis

Lastro has no bundle analyzer and prints no sizes. `lastro build` reports the number of routes, one `compiling <route>` line per route and the elapsed time. It compiles each route twice and fails if the two results differ, which checks reproducibility and says nothing about size.

The output is plain files, so you can measure it yourself. Each route has its own folder under `dist/client/r/<route>/` (`dist/_lastro/r/<route>/` in a static export) with `polyfills-*.js`, `registry.js`, `run.js`, `modules.json` and one file per module under `m/`. Modules are minified separately, with inline source maps, and are never bundled together. A visualizer that expects a bundle has nothing to analyze.

## How it works

The behavior above comes from three places in `packages/lastro/src`:

- `build/index.js` compiles every route twice, writes its polyfills, runtime and modules, writes one global stylesheet for all of them, and deletes the cache first.
- `server/app.js` renders and compresses each request and sends every response with `cache-control: no-store`.
- `client-runtime/registry.js` downloads each module in its own request, one at a time.

Nothing in this guide can be turned off, because nothing in it can be turned on. `thoroughness` has one setting, and it is `maximum`.

## Next steps

- [Images](/guides/images/): the one image component and its banned optimizations.
- [Head management](/guides/head/): the banned resource hints.
- [Benchmarks](/reference/benchmarks/): what all of this costs.
- [Doing the opposite](/reference/opposite/): the advice Lastro declines.
