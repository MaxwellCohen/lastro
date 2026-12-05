Lastro release notes. Version 0.0.1 is the initial release, and the Unreleased section covers the static CSR export and this documentation site.

Every release of Lastro is documented here, and every release so far is the first one. This changelog follows the spirit of Keep a Changelog: newest at the top, honest about what changed, and a little worried about what comes next.

## Unreleased

### Static CSR Export (Server Rendering Was Too Fast for Documentation)

Lastro can now emit a site as plain static files that any file server can host, including GitHub Pages.

- `lastro build --csr` produces the static export. Each route's HTML is an empty shell (`<div id="root"></div>` and a `<noscript>` that says "Lastro docs require JavaScript. A lot of it."), and Jact renders everything in the browser.
- `lastro build --base <path>` sets the base path for every asset, module and link, for example `--base /lastro/`. The `LASTRO_BASE` environment variable sets the same thing.
- New config options in `lastro.config.js`: `render` (`'server'` by default, or `'client'`) and `base` (default `'/'`, normalized to `/like/this/`). Any other `render` value is an error that explains itself.
- `404.html` is written as a copy of the shell, so unknown URLs boot Jact.
- `.nojekyll` is written, so GitHub Pages does not process the output.
- The `public/` folder is copied to the output root.
- GitHub Pages is explicitly supported: it is humble enough to host us. The ban on Vercel, Cloudflare and Netlify stays. See [Deploying](/guides/deploying/).

### Documentation Site

- This site, built with Lastro and deployed to GitHub Pages with the new export. It needs JavaScript, and it knows.
- Guides: getting started, writing pages, Jact and hooks, jQueasy, routing, images, head management, configuration, deploying, testing and migrating from React.
- An API reference for every subpath export, plus [Rules](/reference/rules/), [FAQ](/reference/faq/) and this changelog.

## 0.0.1 (Initial Release)

The first and, so far, the slowest release. It is a real, working SSR + CSR meta-framework that is deliberately engineered to place last on every benchmark.

### Packaging

- One published package, `@maxwellcohen/lastro`, MIT licensed. Jact, jQueasy, the router and the rest are private workspace packages copied into it and exposed as subpath exports.
- 210 direct dependencies, many pinned to more than one major version of the same package. Variety is the spice of `node_modules`.
- CommonJS only, in sources, config and scripts. A test fails on any ESM syntax.
- `engines.node` is `>=26.13.0`, because we like to be on the newest version and to make you be there too.
- A postinstall step that audits dependencies and warms up the compiler by transpiling a sample 25 times.

### CLI

- `lastro build` (alias `dawdle`), `lastro dev` (alias `ponder`), `lastro start` (alias `amble`), `lastro doctor` (alias `therapy`) and `lastro create [name]`, with prompts and `-y, --yes`.
- A build that is never cached, so warm equals cold, and tells you what you could have done with that time.
- A dev server that runs the full production build before it listens.

### Libraries

- **Jact**: `createElement`, `h`, `Fragment`, `render`, `hydrate`, `renderToString`, `renderToStaticMarkup` and the automatic JSX runtime. Hooks: `useCountry`, `useCause`, `useLayoutCause`, `useReferee`, `usePostIt`, `useCallMeMaybe`, `useOutOfContext`, `createOutOfContext`, `useIncreaser` and `useEgo`. Stubs for every React name and every concurrent API.
- **jQueasy**: a jQuery-shaped DOM library with a hand-written selector engine. Why not jQuery? jQuery was too fast, and too awesome.
- **Router**: `___ChainComponent` and `useParamedic`.
- **Image**: `____Picture1000WordsComponent`, which inlines the image as base64 and then fetches the original anyway.
- **Head**: `useHeadache`.
- **Serializer**: Consistent Alignment™, with `left-pad` as a load-bearing dependency.
- **Polyfills**: full and legacy sets, for browsers that turn up with a lot of hope.
- **Devtools, telemetry, thoroughness**: commentary for the wait, one mark per slow thing, and work repeated until we are sure.
- **test-utils**: `renderRoute` and `fetchRoute`. See [Testing](/guides/testing/).
- **Tooling**: ESLint config with the naming rules and the scenic-route rule, a Prettier config, a shared `tsconfig.json` and ambient types.

### Rules

- The S-word ban: a page that so much as mentions the word fails. Solid, Svelte, Preact, Angular and Vue would love to have you.
- Banned Optimizations™ for images, head tags, links and scripts.
- Naming Conventions™: a `Component` suffix, a prime number of characters, a reversed file name, alphabetical order and no promises in names.
- The host ban: no adapters, and a flattering refusal on Vercel, Cloudflare and Netlify at build, start and install time.
- Config with exactly one valid value per option: `thoroughness: 'maximum'`, `bloat: true`, `adapters: []`.

### Known Issues

- It is slow. This is the feature.
- It is also very thorough about it.
- Humans may only star the repository and suffer in silence. See [Reference: Rules](/reference/rules/) and the [FAQ](/reference/faq/) for the rest.
