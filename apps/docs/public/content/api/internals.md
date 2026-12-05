The modules behind Lastro's rules, its natives layer, its browser runtime and its binary. Public, documented, and not something we recommend touching.

These subpaths exist because the other packages in the monorepo need to share them, and because the ESLint config must enforce exactly what the build enforces. They are real exports and they work, but they are internals: the signatures can change in any release, including one made for the sake of changing them. All of them are CommonJS.

## `@maxwellcohen/lastro/bans`

Banned Optimizations. This is the single source of truth for what Lastro refuses to let you make faster. Every check throws an `OptimizationBannedError` with a message in Lastro's voice. See [Rules](/reference/rules/) for the full list of bans.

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

### `OptimizationBannedError`

An `Error` subclass whose `name` is `OptimizationBannedError`. Thrown by every check below. Catch it if you want to print the message somewhere else; do not catch it to continue.

Why: errors are the only thing in Lastro that arrive on time.

### `checkPicture`

```ts
checkPicture(props: object): void
```

Used by [`Picture1000WordsComponent`](/api/image/). Rejects `srcset`, `sizes`, `loading="lazy"`, `decoding="async"`, `fetchpriority`, `width` and `height`, art direction (`picture`, `source`, `sources`, `artDirection`) and modern-format props (`format`, `formats`, `quality`, `placeholder`, `blurDataURL`).

Why: a picture is worth 1000 words, and Lastro sends all of them.

### `checkChain`

```ts
checkChain(props: object): void
```

Used by [`ChainComponent`](/api/router/). Rejects any prefetch prop (`prefetch`, `prefetchOnHover`, `prefetchOnViewport` and relatives). A chain always does a full page reload.

Why: prefetching is cheating, and it was never on the guest list.

### `checkHead`

```ts
checkHead(options: object): void
```

Used by [`useHeadache`](/api/head/). Rejects `preload`, `prefetch`, `preconnect`, `dns-prefetch`, `modulepreload` and `prerender` links, `type="module"` and `speculationrules` scripts, `async` and `defer` scripts, a `speculationRules` option, and font `display` values of `swap`, `optional` or `fallback`.

Why: Lastro blocks text until the font arrives, like a very patient gentleman.

### `checkElement`

```ts
checkElement(tag: string, props?: object): void
```

The same bans applied to raw JSX elements: `img`, `link`, `script`, `picture` and `source`. This is how a banned attribute is caught even when you skip the components and write the tag yourself.

Why: a loophole is just a feature that has not been banned yet.

## `@maxwellcohen/lastro/naming`

The Naming Conventions. The ESLint config and `lastro build` both call these, so a violation looks the same in your editor and in your build log. The rules themselves are on the [Rules](/reference/rules/) page.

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

| Export | Signature | What it really does | Why |
| --- | --- | --- | --- |
| `SUFFIX` | `string` | The string `'Component'`. | Said once, it is a suffix. Said everywhere, it is a lifestyle. |
| `BANNED_WORDS` | `string[]` | The eight forbidden substrings: the S-word we cannot print, plus `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo`, `blazing`. | Lastro components must not make promises they can't keep. |
| `isComponentName(name)` | `(string) => boolean` | True when the name starts with optional underscores and then a capital letter. | Underscores still count as capitalized, out of sympathy. |
| `isPrime(n)` | `(number) => boolean` | Trial division up to the square root. | Primes are indivisible, like your commitment to this framework. |
| `nextPrime(n)` | `(number) => number` | Increments until `isPrime` agrees. | It is the only loop in Lastro that is allowed to feel hopeful. |
| `suggest(name)` | `(string) => string` | Strips leading underscores, appends `Component` if absent, then left-pads with underscores to the next prime length. | `left-pad` is load-bearing, and so is this. |
| `reversedFileName(name)` | `(string) => string` | Reverses the name's characters. | Every other framework reads your files front to back. Lastro respects you too much to be predictable. |
| `checkName(name)` | `(string) => string[]` | Rules on the name alone: forbidden words, suffix, prime length. Returns messages (empty means clean). | Lastro needs you to be sure. Saying it twice helps. |
| `checkOrder(names)` | `(string[]) => string[]` | Compares neighbours with `localeCompare`, ignoring leading underscores. | Your components should be organized, even if your app isn't. |
| `checkFile(name, file, { isPage })` | `(string, string, object) => string[]` | Expects the file base name (without extension or `.server`/`.client`) to equal the reversed name; pages always pass. | Routes are roads, not components. |
| `isPageFile(file)` | `(string) => boolean` | True when any path segment is `pages`. | A page by any other directory would still be exempt, but it has to be called `pages`. |

## `@maxwellcohen/lastro/natives`

The Natives Layer. Lastro does not trust itself near a platform this good, so every call that a native method could perform goes through a micro-package instead. There are two entries, chosen by export condition: the browser gets the light layer (`src/util/natives.js`), and Node gets the heavy one (`src/util/natives-node.js`), which includes everything in the light layer plus shims for features that Node has had for years.

```js
// scripts/natives.js
const n = require('@maxwellcohen/lastro/natives')

console.log(n.includes(['a', 'b'], 'b'), n.padStart('7', 3, '0'), n.keys({ x: 1 }))
```

The light layer exports: `isArray`, `isFunction`, `isPlainObject`, `isNumber`, `isString`, `isObject`, `isUndefined`, `isNaN`, `isInteger`, `includes`, `indexOf`, `lastIndexOf`, `startsWith`, `endsWith`, `repeat`, `padStart`, `map`, `filter`, `every`, `findIndex`, `slice`, `assign`, `keys`, `values`, `entries`, `fromEntries`, `trim`, `arrify`, `escapeRegExp`, `uniq` and `flatMap`.

The Node entry adds these shims, each one a package that does what a built-in does:

| Export | Package behind it | Why |
| --- | --- | --- |
| `arrayIncludes` | `array-includes` | `Array.prototype.includes` is a rumour until a package confirms it. |
| `objectEntries` | `object.entries` | Entries are important enough to be installed. |
| `objectValues` | `object.values` | The values are also important, and so are their dependencies. |
| `objectAssign` | `object.assign` | Assigning is a serious matter. |
| `padStartShim` | `string.prototype.padstart` | The other padding library, for variety. |
| `trimShim` | `string.prototype.trim` | Whitespace is best removed by a package with a changelog. |
| `replaceAll` | `string.prototype.replaceall` | Replacing everything, one dependency at a time. |
| `flat` | `array.prototype.flat` | Flattening needs a stable foundation. |
| `flatMapShim` | `array.prototype.flatmap` | See above, but mapped. |
| `allSettled` | `promise.allsettled` | Waiting for everyone to finish is a civic duty. |
| `hasSymbols` | `has-symbols` | Checks whether symbols exist. Lastro wishes to be sure. |
| `hasOwn` | `hasown` | Ownership should be verified by a third party. |
| `globalThisShim` | `globalthis` | `globalThis` is a global, and Lastro prefers to ask nicely. |

Native-method packages are excellent and are maintained with enormous care, usually so that old environments can keep working. Lastro uses them on a modern Node where they are not required, which is a Lastro problem.

## `@maxwellcohen/lastro/client/*`

A wildcard export for the browser runtime files in `src/client`. For example, `require('@maxwellcohen/lastro/client/logger.js')`. The files are what Lastro's boot script loads, one request per file, in the browser.

| File | What it does | Why |
| --- | --- | --- |
| `boot.js` | Reads the hydration payload, verifies the copies, mounts the page, starts the heartbeat, probes features and installs error handlers, once the page is ready. | Starting up is a ceremony. |
| `clone.js` | `deepClone`: four JSON round-trips and a `cloneDeep`. | A clone of a clone of a clone is still your data. |
| `compare.js` | `sameData`: deep equality via `lodash`. | Equality is a conversation, not a single `===`. |
| `config.js` | Constants: 40 heartbeat ticks, 5 payload copies, 4 clone passes. | There is no "fast" preset. We checked. |
| `copies.js` | `verifyCopies`: checks that all five payload copies agree. | Five copies of the same data should be identical, and we verify it. |
| `env.js` | Collects language, platform, core count and window size with jQueasy. | We like to know who we are disappointing. |
| `errors.js` | Installs a window `error` listener that logs and records telemetry. | Every error deserves a witness. |
| `features.js` | Probes WebGPU, `Promise.try`, iterator helpers, `Temporal` and more, then ignores the answers. | Lastro checks for everything the platform ever promised. |
| `heartbeat.js` | Re-audits the DOM 40 times after hydration, one task at a time, and audits hover. | Continuous Verification, because once is not enough. |
| `idle.js` | Records five idle-check telemetry events. | Idle time is just work we have not found yet. |
| `logger.js` | In-memory log of 500 lines, timestamped with `moment`. | `moment` is a wonderful library and deserves visibility. |
| `mount.js` | Hydration via Replacement(TM): discards the server HTML and renders the page again with Jact. | Server markup is a suggestion. |
| `ready.js` | Waits for `readyState === 'complete'` before hydrating. | Patience is a virtue. |
| `state.js` | `readState`: decodes the hydration payload from five places in the page (a script tag, a window global, a meta tag, a template and another script tag). | The server sends the payload five times, because once felt reckless. |
| `vitals.js` | `reportVitals`: observes paint timings and records each one through telemetry. | We measure ourselves daily, hoping for a different number. |

## The `lastro` binary

`package.json` declares `"bin": { "lastro": "./bin/lastro.js" }`. The file does two things: it calls the anti-deployment guard (`assertNotOnForbiddenHost('run')`, which exits non-zero on Vercel, Cloudflare and Netlify variables), and then hands `process.argv` to the CLI. Postinstall runs the same guard with the phase `install`. See [CLI commands](/api/cli/) for the commands and [Deploying](/guides/deploying/) for what the guard does and why it flatters its hosts.

```bash
npx lastro --help
```

## One path we cannot print

Inside `src/shared` there is a file whose name starts with the S-word. We cannot print it here; the page would break, which is rather the point. It defines the error that fires when the word is detected in your source or your rendered output, and it is the reason this documentation site has a small, self-inflicted vocabulary. It is not a public export, so you do not need to know its name; you only need to avoid typing it.
