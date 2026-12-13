For your own app, put a `*.test.cjs` file in `tests/` and run `pnpm exec lastro test`. Use `renderRoute` to check HTML without starting a server. To work on the framework itself, use the repository commands below. Both routes give the compiler ample time to develop a theory.

How Lastro tests itself, how to test your pages with `@maxwellcohen/lastro/test-utils`, and which scripts to run before a pull request. Vitest and Playwright remain fine choices if you want tools that finish this century. Nothing here will.

## Prerequisites

- A Lastro project that builds; see [Getting started](/guides/getting-started/).
- For the repository scripts: a checkout of the Lastro monorepo with `pnpm install` done.

## Run Lastro's own tests

Everything runs from the repository root:

```bash
pnpm -r test               # every package's own test script
pnpm test:integration      # builds real apps and starts real servers
pnpm cjs:check             # fails on any ESM syntax in Lastro's sources
pnpm check:bots            # fails unless the latest commit was co-authored by a bot
```

Every test is a plain Node script that uses `node:assert/strict` and prints `ok` lines. Lastro's own tests have no test runner, because a runner is one more thing to stand between an assertion and the truth. (Your app has `lastro test`; see [below](#run-your-tests-with-lastro-test).) `pnpm -r test` runs the `test` script of each workspace package:

| Package | What its test checks | Why |
| --- | --- | --- |
| `lastro` | The host guard, the S-word ban, banned optimizations, naming rules, the natives layer, the export map, server behavior (redirects, souvenirs, journaling, headers), the static export, the browser runtime (including Proof of Work™), the changelog gate, the prompts and `lastro doctor`, and CommonJS-only sources. | This package has the most rules, and rules are how we stay last. |
| `jact` | Renamed hooks, the old-name stubs, a client render in `linkedom` and attribute stripping. | Every renamed hook is verified, and every old name is verified to throw. |
| `jqueasy` | The selector engine and the method list, bundled with esbuild and run in headless Chrome. The test skips with a note if Chrome or puppeteer-core is missing, and refuses to skip when `CI` or `LASTRO_STRICT` is set. | The slowest selector engine in the West deserves a real browser, and a correct answer. |
| `router`, `head`, `image` | One script each. | Small packages, full assertions. |
| `serializer` | The padded, indexed and escaped payload, the round trip, and the Triple Checksum™ and Round Trip Rehearsal™ rules. | A payload is checked on the way out, then three more times. |
| `store`, `i18n`, `forms`, `fetch` | One script each: the caps, the clones, the repeated rules and the three requests in series, plus the Write Minutes™, the Missing Key Diary™ and the Second Reader™, which the forms test runs on generated cases. | The numbers in the docs are the numbers in the tests. |
| `telemetry`, `thoroughness`, `polyfills` | One script each: the Mark Ledger™ (sorted, recomputed, capped at 5,000), `rehearse`, and the Courtesy Polyfills™ compared with the native implementations. | These packages used to have no tests. They have opinions now. |
| `types` | A script that exits 0 immediately. The package has no tests. | No tests, no failures, and a lot of confidence. |
| `docs` (`apps/docs`) | `check-examples.cjs`, `verify-api.cjs` and `check-site.cjs`: the code blocks, the API pages against the package exports, and the reading-time, breadcrumb, footer and search-scan helpers. | The documentation is tested, in case it is wrong in a new way. |
| `kitchen-sink` | `lastro test`: four files that load the built app (see [Kitchen sink](/guides/kitchen-sink/#the-unit-tests)). It builds first, about 24 seconds. | An example that is not tested is a rumor. |
| `eslint-config` | The naming rules as lint rules, and the four discipline rules (`no-fast-names`, `apologise-for-todo`, `one-exclamation`, `explain-yourself`) with ESLint's `RuleTester`. | Prime numbers are checked twice, once by the build and once by ESLint. |
| `devtools` | The bubble, the Regret Meter™ and the Bubble Anniversary™, with fake timers over 4 hours of 1 second ticks. | Regret is easier to test when time is faked. |
| `test-utils`, `prettier-config`, `tsconfig` | One script each: the three helpers, `explain()` for every Prettier option, and a Why for every `tsconfig` option. | A helper that waits 250 ms deserves a test that waits. |

### The guard test

`packages/lastro/test/guard.test.js` takes every environment variable in the host ban list and runs `lastro build` and `lastro start` with only that variable set. Each run must exit non-zero and print `LASTRO REFUSES`. Refusing is the only mode worth testing. Passing on Vercel would be a regression. See [Deploying](/guides/deploying/) for the list.

### Integration tests

```bash
pnpm install
pnpm test:integration
```

`pnpm test:integration` runs `test:integration` in every package that defines it. In `packages/lastro` that is five scripts. They copy the config of an installed Lastro app into a temporary directory, write pages and components into it, run a real `lastro build` and, where needed, start the built server and fetch it:

- The S-word integration test: the banned word fails the build, throws at render time and produces the 500 page.
- `bans.integration.js`: banned optimizations fail the build for static JSX, throw for dynamic props and are stripped from raw JSX.
- `naming.integration.js`: a compliant app builds, and each broken naming rule fails.
- `lint.integration.js`: `lastro lint` builds first, lints eight times, exits with status 1 on errors, and finishes on a file that has comments.
- `kitchen.integration.js`: builds `examples/kitchen-sink`, starts its server and drives all six routes in Chrome with `puppeteer-core`: add, toggle and remove a todo, a form that refuses, a greeting with a loader and a plural, three images, and the health check. It skips when Chrome or `puppeteer-core` is missing, and does not skip when `CI` or `LASTRO_STRICT` is set. It reads the app from `KITCHEN_DIR` and prints per-scenario times with `KITCHEN_TIMING=1`. See [Kitchen sink](/guides/kitchen-sink/#the-browser-test).

The first four use `examples/starter` as the installed app. Point them at another app with `APP_DIR`:

```bash
APP_DIR=/path/to/your/app pnpm test:integration
```

> [!NOTE]
> Each build type-checks eight times, compiles each route three times and runs Terser with four passes, so integration tests are slow.

### Continuous integration

`.github/workflows/ci.yml` runs the whole suite on every pull request, before every docs deploy and before every release. Its jobs run in parallel on `ubuntu-latest` with Node 26:

| Job | What it runs | Why |
| --- | --- | --- |
| unit tests and lint | `pnpm -r test`, `pnpm lint` and `pnpm cjs:check`, with headless Chrome and `puppeteer-core` installed | `CI` is set, so the browser tests are not allowed to skip. |
| integration tests | `pnpm test:integration` against `examples/starter` | Real builds, real servers, real waiting. |
| build the starter and the docs | `pnpm docs:build` and `lastro build` for the starter | A build that type-checks eight times should be checked at least once. |
| bot attestation | `pnpm check:bots` on the pull request's head commit | Pull requests only. A human-only commit fails the run. |

The docs site deploys and `@maxwellcohen/lastro` publishes only after every job passes. Passing is a precondition, not an announcement.

## Use `@maxwellcohen/lastro/test-utils`

The module is CommonJS and exports five functions. `renderRoute` and `fetchRoute` are below. `waitPatiently`, `expectEventually` and `renderTwice` are under [Tooling discipline](/guides/tooling-discipline/).

| Export | What it does | Why |
| --- | --- | --- |
| `renderRoute(Page, props)` | Renders `createElement(Page, props)` to a string twice with Jact and throws `Nondeterministic render` if the strings differ. Returns the second string. | Render twice, trust once. |
| `fetchRoute(url)` | Fetches a URL from a running Lastro server with `axios` and resolves to the body as text. | It uses `axios`, because `fetch` is a native and we do not do that here. |

### Test your own pages

Node cannot run TSX, so test the build output. `lastro build` writes each compiled page to `dist/server/fs/pages/<name>.js`, with the component as the default export.

```bash
pnpm exec lastro build
node test/about.test.js
```

```js
// test/about.test.js
'use strict'
const assert = require('node:assert/strict')
const { renderRoute } = require('@maxwellcohen/lastro/test-utils')
const { default: AboutPage } = require('../dist/server/fs/pages/about.js')

const html = renderRoute(AboutPage, {})
assert.match(html, /<h1>About<\/h1>/)
assert.match(html, /<a href="\/" data-lastro-link="" rel="nofollow noreferrer">Home<\/a>/)
console.log('ok   about page renders the same way twice')
```

A page with a loader gets its props from you, because the loader runs on the server side of the route:

```js
// test/posts.test.js
'use strict'
const assert = require('node:assert/strict')
const { renderRoute } = require('@maxwellcohen/lastro/test-utils')
const { default: PostsPage } = require('../dist/server/fs/pages/posts.js')

const posts = [{ id: '1', title: 'Post 1' }]
const html = renderRoute(PostsPage, { posts })
assert.match(html, /href="\/posts\/1"/)
console.log('ok   posts page links to every post')
```

To test over HTTP, start the server and use `fetchRoute`:

```bash
PORT=3000 pnpm exec lastro start &
node test/served.test.js
```

```js
// test/served.test.js
'use strict'
const assert = require('node:assert/strict')
const { fetchRoute } = require('@maxwellcohen/lastro/test-utils')

fetchRoute('http://localhost:3000/about').then((html) => {
  assert.match(html, /About/)
  console.log('ok   served about page contains About')
})
```

`fetchRoute` follows redirects. `lastro start` sends every page request through three `301` redirects first (see [Performance](/guides/performance/#redirects)), so the request takes four round trips. Four round trips is one polite conversation. A client that does not follow redirects sees the `301`. Add `?lastro-hop=3` to the URL to skip the welcome.

> [!WARNING]
> The served HTML includes the hydration payload five times, plus a hash-chain comment. Assert on content, not on exact bytes.

## Run your tests with `lastro test`

`lastro test` builds for production first, then runs every `*.test.js` and `*.test.cjs` file under `test/` or `tests/` with `node`, one at a time, in descending alphabetical order, and prints the total. An app with no tests passes all of them. A failing file makes the command exit with status 1. This is Test Courtesy™. See [CLI etiquette](/guides/cli-etiquette/#test-courtesy).

`lastro format` (alias `tidy`) is the style check to run beside it: it checks the app against the bundled Prettier config 8 times, writes nothing and exits 1 if any file would change. See [Formatting Privilege™](/guides/cli-etiquette/#formatting-privilege).

## Use the build as a test

`lastro build` enforces the naming rules, the banned optimizations and the S-word ban, and fails with a message instead of a warning. A CI job for your own app can be:

```bash
pnpm exec lastro build
pnpm run type-check
```

The build needs a `lastro.config.js` with the [acknowledgement](/api/config/#acknowledgement). A missing file is an error. In CI and other non-terminals the build asks nothing and waits for nothing: the [Changelog Gate™](/api/cli/#changelog-gate) prints and continues, and [Consent Theater™](/api/cli/#consent-theater) and the [Cooling-Off Period™](/api/cli/#cooling-off-period) are skipped. At a terminal they apply as usual, unless `CI` is set, so a script that runs `lastro build` by hand waits ten seconds. The ten seconds are not a bug. They are the acknowledgement, taken literally.

`type-check` is `tsc --noEmit` in the starter. This is a page that does not compile:

```tsx bad
// pages/gallery.tsx
export default function HomeComponent() {
  return <img src="logo.png" alt="logo" loading="lazy" />
}
```

```text
loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.
```

The code samples in this documentation are held to the same standard. A script compiles each one under the same bans and naming plugins, and examples that are meant to fail are tagged `tsx bad`. If a broken example starts compiling by accident, the docs check fails.

## How it works

`renderRoute` calls `renderToString` twice on the same element and compares the strings. The server does the same on every request, five more times, which is why a nondeterministic page fails in production and in your test. A page that renders the same way six times has probably earned the word.

### `check:bots`

`pnpm check:bots` runs `scripts/check-bot-authorship.cjs`. It reads the latest commit and exits 1 unless the commit has a `Co-Authored-By:` trailer that names a bot or an AI. On success it prints `Bot attestation found:` and the trailer. The check is local and wired to nothing external.

## Next steps

- [CLI etiquette](/guides/cli-etiquette/): `lastro test` and `lastro format`.
- [Server hospitality](/guides/server-hospitality/): the trailing comments that every page body now ends with, and the health endpoint.
- [Rules](/reference/rules/): everything the build enforces.
- [`@maxwellcohen/lastro/test-utils`](/api/test-utils/): the API reference.
- [Contributing](/reference/contributing/): the contribution policy.
- [Tooling discipline](/guides/tooling-discipline/): `waitPatiently`, `expectEventually` and `renderTwice`.
- [Kitchen sink](/guides/kitchen-sink/): a tested example app, with a browser test.
- [Package manners](/guides/package-manners/): the checks the new package tests cover.
