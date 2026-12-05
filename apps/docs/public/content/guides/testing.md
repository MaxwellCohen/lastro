How Lastro tests itself, how to test your own pages with @maxwellcohen/lastro/test-utils, and which scripts to run before a bot opens a pull request.

Lastro has tests, and they pass. This is the most suspicious thing about the project. Every test is a plain Node script that uses `node:assert/strict` and prints `ok` lines, because a test runner would be a dependency we only had to think about once, and we already have 210 of those.

## How Lastro Tests Itself

Everything runs from the repository root:

```bash
pnpm -r test               # every package's own test script
pnpm test:integration      # builds real apps and starts real servers
pnpm cjs:check             # fails on any ESM syntax in Lastro's sources
pnpm check:bots            # fails unless the latest commit was co-authored by a bot
```

`pnpm -r test` runs the `test` script of every workspace package. The interesting ones:

| Package | What its test checks | Why |
| --- | --- | --- |
| `lastro` | The host guard, the S-word ban, banned optimizations, naming rules, the natives layer, the export map, server hardening and CommonJS-only sources | This package has the most rules, and rules are how we stay last. |
| `jact` | Renamed hooks, the old-name stubs, a client render in `linkedom`, attribute stripping | Each hook is renamed with care, then tested with more care. |
| `jqueasy` | The selector engine and the method list, bundled with esbuild and exercised in headless Chrome (it skips with a note if Chrome or puppeteer-core is missing, and refuses to skip under `CI` or `LASTRO_STRICT`) | The slowest selector engine in the West deserves a real browser, and a correct answer. |
| `router`, `head`, `image`, `serializer` | One script each | Small packages, full assertions. |
| `eslint-config` | The naming rules as lint rules | Prime numbers are checked twice, once by the build and once by ESLint. |
| the other eight | `node -e "process.exit(0)"` | Eight packages have a test script that exits immediately with success. It is the fastest thing in the repository, so we do not talk about it. |

The `lastro` package's own checks include `guard.test.js` (below), `bans.test.js`, `naming.test.js`, `natives.test.js`, `members.test.js`, `server.test.js`, `cjs-only.test.js` and a suite for the banned S-word, which we cannot name here for reasons you will understand when you try to write one.

### The Guard Test

`guard.test.js` is the proudest one. It takes every environment variable in the host ban list and, for each one, runs both `lastro build` and `lastro start` with only that variable set. Each run must exit non-zero and print `LASTRO REFUSES`. That is one run per variable per command, and a Lastro pull request that loses one is rejected with enthusiasm. See [Deploying](/guides/deploying/) for the list.

### Integration Tests

```bash
pnpm install
pnpm test:integration
```

`pnpm test:integration` runs `test:integration` in every package that has one. In `packages/lastro` that means three scripts, which copy the config of an installed Lastro app into a temporary directory, write pages and components into it, run a real `lastro build` and, where needed, start the built server and fetch it:

- the S-word integration test: the banned word fails the build, throws at render time, and produces the 500 page;
- `bans.integration.js`: banned optimizations fail the build for static JSX, throw for dynamic props and are stripped from raw JSX;
- `naming.integration.js`: a compliant app builds, and every broken naming rule does not.

They use `examples/starter` as the installed app by default. Point them elsewhere with `APP_DIR`:

```bash
APP_DIR=/path/to/your/app pnpm test:integration
```

Each build type-checks eight times and runs four Terser passes, so integration tests are slow. That is not a bug in the tests.

## `@maxwellcohen/lastro/test-utils`

Two functions, both CommonJS:

| Export | What it does | Why |
| --- | --- | --- |
| `renderRoute(Page, props)` | Renders `createElement(Page, props)` to a string twice with Jact and throws `Nondeterministic render` if the two strings differ. Returns the second one. | Render twice, trust once. |
| `fetchRoute(url)` | Fetches a URL from a running Lastro server and resolves to the body as text. | It uses `axios`, because `fetch` is a native and we do not do that here. |

### Testing Your Own Pages

Pages are TSX, and Node cannot run TSX, so test the build output. `lastro build` writes each compiled page to `dist/server/fs/pages/<name>.js`, with the component as the default export.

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
assert.match(html, /<a href="\/" data-lastro-link="">Home<\/a>/)
console.log('ok   about page renders the same way twice')
```

A page with a `loader` gets its props from you, because the loader lives on the server side of the route:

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

To test the whole thing over HTTP, start the server and use `fetchRoute`:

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

The served HTML includes the hydration payload, which the serializer left-pads, so assert on content and not on exact bytes.

## Compile-Checking (the Build Is the Test)

For Lastro, "does it compile" is a test with teeth. `lastro build` enforces the naming rules, the banned optimizations and the ban on the S-word in your source, and it fails with a message instead of a warning. A good CI job for your own app is just:

```bash
pnpm exec lastro build
pnpm run type-check
```

`type-check` is `tsc --noEmit` in the starter. If you would like to see a failure on purpose, this page does not compile, and that is its whole job:

```tsx bad
// pages/gallery.tsx
export default function HomeComponent() {
  return <img src="logo.png" alt="logo" loading="lazy" />
}
```

```text
loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.
```

The code samples in this documentation are held to the same standard: they are written to disk and built by the same `lastro build`, and the ones that are meant to fail are tagged `tsx bad`.

## `check:bots`

```bash
pnpm check:bots
```

This runs `scripts/check-bot-authorship.cjs`. It reads the latest commit and exits 1 unless it carries a `Co-Authored-By:` trailer that names a bot or an AI. On success it prints `Bot attestation found:` and the trailer. It is local only and wired to nothing external, so no CI job deploys, pushes or judges you. See [Reference: Rules](/reference/rules/) for everything else Lastro insists on.
