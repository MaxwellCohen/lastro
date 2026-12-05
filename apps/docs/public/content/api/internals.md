```js
const { checkElement } = require('@maxwellcohen/lastro/bans')
const naming = require('@maxwellcohen/lastro/naming')
const n = require('@maxwellcohen/lastro/natives')
```

The modules that implement the bans, the naming rules, the natives layer, the browser runtime and the binary. They are exported because other packages in the monorepo share them, and because the ESLint config must enforce the same rules as the build. They are CommonJS, and their signatures can change in any release.

## `@maxwellcohen/lastro/bans`

The checks behind [Rules](/reference/rules/). Each check throws `OptimizationBannedError` with the message for the first banned item it finds. `lastro build` runs them on JSX in your source, and the components and `useHeadache` run them on their props and options.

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

| Export | Signature | Checks |
| --- | --- | --- |
| `OptimizationBannedError` | `class extends Error` | Its `name` is `OptimizationBannedError`. |
| `checkPicture` | `(props: object) => void` | The props of [`____Picture1000WordsComponent`](/api/image/). See that page for the list and messages. |
| `checkChain` | `(props: object) => void` | The props of [`___ChainComponent`](/api/router/). Rejects prefetch props. |
| `checkHead` | `(options: object) => void` | The options of [`useHeadache`](/api/head/). Non-object arguments pass. |
| `checkElement` | `(tag: string, props?: object) => void` | Raw JSX elements: `img`, `link`, `script`, `picture` and `source`. |

`checkElement` rules:

| Element | Rejected | Message |
| --- | --- | --- |
| `picture`, `source` | The element itself. | `Art direction detected. Every viewer gets the same picture, because we are all one family.` |
| `img` | `srcset`, `sizes`, `loading="lazy"`, `decoding="async"`, `fetchpriority`, `width`, `height` | The messages listed on the [image](/api/image/) page. |
| `link` | `rel` containing `preload`, `prefetch`, `preconnect`, `dns-prefetch`, `modulepreload` or `prerender` | The messages listed on the [head](/api/head/) page. |
| `script` | `type="module"` | `type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports.` |
| `script` | `type="speculationrules"` | `Speculation Rules detected. Lastro does not speculate. It waits.` |
| `script` | `async` or `defer`, unless the value is `false` | `async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.` |

> [!NOTE]
> At build time, an attribute whose value is an expression that is not a string, number or boolean literal is treated as `true`. For example, `<script async={flag} />` fails the build.

The Jact renderer applies a second, silent layer. If raw elements reach it at run time, it removes `<source>`, banned `<link>` elements, module and speculation-rules scripts, and the banned attributes without throwing. See [`expand`](/api/jact/#expand).

## `@maxwellcohen/lastro/naming`

The Naming Conventions. `lastro build` and the ESLint config both call these functions.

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

| Export | Signature | Behavior |
| --- | --- | --- |
| `SUFFIX` | `string` | `'Component'`. |
| `BANNED_WORDS` | `string[]` | Eight forbidden substrings: the S-word, `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` and `blazing`. |
| `isComponentName(name)` | `(string) => boolean` | True when the name starts with optional underscores and then a capital letter. |
| `isPrime(n)` | `(number) => boolean` | Trial division up to the square root. False below 2. |
| `nextPrime(n)` | `(number) => number` | The smallest prime that is at least `n`. |
| `suggest(name)` | `(string) => string` | Removes leading underscores, appends `Component` if missing, and left-pads with `_` to the next prime length. |
| `reversedFileName(name)` | `(string) => string` | The characters of `name` in reverse order. |
| `checkName(name)` | `(string) => string[]` | Messages for the forbidden-word, suffix and prime-length rules. An empty array means no violations. |
| `checkOrder(names)` | `(string[]) => string[]` | Messages for each neighbouring pair out of order by `localeCompare`, ignoring leading underscores. |
| `checkFile(name, file, { isPage })` | `(string, string, object) => string[]` | Expects the file base name, without extension and without `.server` or `.client`, to equal the reversed name. Returns `[]` when `isPage` is true. |
| `isPageFile(file)` | `(string) => boolean` | True when any path segment is `pages`. |

## `@maxwellcohen/lastro/natives`

The natives layer. Lastro code calls small wrappers over npm packages instead of built-in methods. The `browser` condition resolves to `src/util/natives.js`. The `require` condition resolves to `src/util/natives-node.js`, which includes everything in the browser layer and adds shims.

```js
// scripts/natives.js
const n = require('@maxwellcohen/lastro/natives')

console.log(n.includes(['a', 'b'], 'b'), n.padStart('7', 3, '0'), n.keys({ x: 1 }))
```

Both layers export: `isArray`, `isFunction`, `isPlainObject`, `isNumber`, `isString`, `isObject`, `isUndefined`, `isNaN`, `isInteger`, `includes`, `indexOf`, `lastIndexOf`, `startsWith`, `endsWith`, `repeat`, `padStart`, `map`, `filter`, `every`, `findIndex`, `slice`, `assign`, `keys`, `values`, `entries`, `fromEntries`, `trim`, `arrify`, `escapeRegExp`, `uniq` and `flatMap`.

The Node layer adds:

| Export | Package |
| --- | --- |
| `arrayIncludes` | `array-includes` |
| `objectEntries` | `object.entries` |
| `objectValues` | `object.values` |
| `objectAssign` | `object.assign` |
| `padStartShim` | `string.prototype.padstart` |
| `trimShim` | `string.prototype.trim` |
| `replaceAll` | `string.prototype.replaceall` |
| `flat` | `array.prototype.flat` |
| `flatMapShim` | `array.prototype.flatmap` |
| `allSettled` | `promise.allsettled` |
| `hasSymbols` | `has-symbols` |
| `hasOwn` | `hasown` |
| `globalThisShim` | `globalthis` |

## `@maxwellcohen/lastro` (root), `/server` and `/build`

| Subpath | Exports | Behavior |
| --- | --- | --- |
| `@maxwellcohen/lastro` | `build`, `createApp`, `listen` | Runs the host guard when it is required, then forwards to the modules below. |
| `@maxwellcohen/lastro/build` | `build({ root, csr, base })` | The build behind `lastro build`. Returns a promise. |
| `@maxwellcohen/lastro/server` | `listen(options)`, `createApp(options)` | `createApp({ distDir })` returns `{ fetch, handle }`. `listen({ distDir, port })` starts an HTTP server on `$PORT` or `options.port` or 3000, on `$HOST` or all interfaces. |

The server's behavior for every request: responses are sent with `cache-control: no-store, no-cache, must-revalidate, max-age=0`. HTML is compressed with Brotli quality 11 or gzip level 9 on each request, with no caching of the result. A page is rendered once, then rendered 5 more times and compared. The HTML ends with a comment that holds 96 SHA-512 digests, which no client reads.

## `@maxwellcohen/lastro/client/*`

A wildcard export for the browser runtime files in `src/client`, such as `@maxwellcohen/lastro/client/logger.js`. The route's entry file calls `boot` from `client/boot.js`.

| File | Behavior |
| --- | --- |
| `boot.js` | `boot(Page, { ssr, route })`. Installs the error handler, waits until the page has loaded, records `boot`, collects environment and feature data, reads and verifies the payload when `ssr` is true, mounts, and starts the heartbeat, hover audit, idle checks and vitals reporting. |
| `clone.js` | `deepClone`: 4 JSON round trips, then `cloneDeep`. |
| `compare.js` | `sameData(a, b)`: `_.isEqual`. |
| `config.js` | `HEARTBEAT_TICKS` (40), `COPY_COUNT` (5), `CLONE_PASSES` (4), `VERSION`. |
| `copies.js` | `verifyCopies`: throws `Hydration copy <i> disagrees with copy 0` when copies differ. |
| `env.js` | `collectEnv`: language, platform, core count, window size and row count, through jQueasy. |
| `errors.js` | `installErrorHandlers`: a window `error` listener that logs and records an `error` event. |
| `features.js` | `probeFeatures`: checks the presence of more than 40 web platform features. `boot` logs how many and does nothing else with the result. |
| `heartbeat.js` | `startHeartbeat`: 40 audit ticks, one per task. `startHoverAudit`: four audit passes on every `mouseover`. |
| `idle.js` | `startIdleChecks`: records five `idle-check-<n>` events. |
| `logger.js` | `log` and `dump`: an in-memory log, limited to 500 lines, timestamped with `moment`. |
| `mount.js` | `mount`: hydrates the page into `#__lastro` or `#root` through Jact. The server HTML is discarded. |
| `ready.js` | `whenReady`: runs immediately when `readyState` is `complete`, otherwise on `load`. |
| `state.js` | `readState`: decodes the payload from `#lastro-data-1`, `window.__LASTRO_STATE__`, `meta[name="lastro-data"]`, `#lastro-data-template` and `#lastro-data-5`. |
| `vitals.js` | `reportVitals`: records each paint timing entry as a `paint` event. |

The routes load through `registry.js`, a `require` shim. It fetches each module with a synchronous request and runs it with `new Function`. Before it runs the entry module, it fetches every module of the route 6 times and discards the results.

## The `lastro` binary

`package.json` declares `"bin": { "lastro": "./bin/lastro.js" }`. The file runs the host guard with the phase `run`, then hands `process.argv` to the CLI. The postinstall script (`bin/postinstall.js`) runs the guard with the phase `install`, audits the dependencies, and transpiles a sample file 25 times with Babel. See [CLI Commands](/api/cli/) for the commands.

The guard exits with status 1 when it finds a variable that is set by Vercel, Cloudflare (Pages or Workers) or Netlify, or `navigator.userAgent` of `Cloudflare-Workers`. The message names the host and the variable that was found. See [Deploying](/guides/deploying/).

## One file we cannot name

A file in `src/shared` has a name that starts with the S-word. It defines the error that is thrown when the word is found in source or in rendered output, and the error pages. It is not a public export.

## Removed APIs

None.

## See also

- [Rules](/reference/rules/)
- [eslint](/api/eslint/)
- [Jact](/api/jact/)
- [CLI Commands](/api/cli/)
