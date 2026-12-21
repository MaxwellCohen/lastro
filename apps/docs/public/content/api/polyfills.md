Polyfills for browsers that lack the features, and for all the ones that do not. Lastro already loads five bundles of them for each route, so there is nothing to set up. To load one yourself, use a bare import like the one below. There is no function to call.

```ts
import '@maxwellcohen/lastro/polyfills'
```

These are side-effect modules. They export nothing, so `Object.keys(require(...))` is an empty list and this page has no per-export sections.

## Subpaths

| Subpath | Loads | Why |
| --- | --- | --- |
| `@maxwellcohen/lastro/polyfills` | The same file as `/full`. | The short name gets you the whole thing, because moderation is an optimization. |
| `@maxwellcohen/lastro/polyfills/full` | `core-js/full`: every core-js feature, stable and proposed. | Several proposals are still being decided. We have installed them, so that the committee feels no pressure. |
| `@maxwellcohen/lastro/polyfills/es` | `core-js/es`: ECMAScript features. | In case the platform forgot its own language. |
| `@maxwellcohen/lastro/polyfills/web` | `core-js/web`: web platform features. | The platform has features, and Lastro wants a second copy. |
| `@maxwellcohen/lastro/polyfills/regenerator` | `regenerator-runtime/runtime`. | Generators were too good an idea to leave to the engine. |
| `@maxwellcohen/lastro/polyfills/legacy` | `babel-polyfill`, unless `globalThis._babelPolyfill` is already set. | It is deprecated, and nobody had the heart to tell it. |

The `legacy` check exists because `babel-polyfill` throws when it is loaded twice, and [`___ChainComponent`](/api/router/) navigation runs scripts again in the same window. The check reads `globalThis`, which becomes important [further down](#other-browsers).

## Courtesy Polyfills™

The `es`, `web`, `full` and `legacy` bundles end with one more module, `courtesy.js`. It runs after core-js and polyfills eight features that every supported browser already has. The `regenerator` bundle does not include it.

Each feature is detected first and is installed only when it is missing, as a non-enumerable, writable, configurable property. A native implementation is never replaced, and so far there has always been one.

| Feature | Bytes (minified) | Why |
| --- | --- | --- |
| `globalThis`, and the installer | 817 | The platform's name for itself is not assumed. |
| `Array.prototype.at` | 241 | Negative numbers are brave. |
| `Array.prototype.findLast` (with `findLastIndex`) | 502 | The end is a place too. |
| `Array.prototype.findLastIndex` | 308 | A search that ends should say where. |
| `Object.hasOwn` | 156 | Objects are asked directly. |
| `String.prototype.replaceAll` | 415 | A second match deserves the same treatment. |
| `Promise.allSettled` | 337 | Nobody should be left out. |
| `structuredClone` | 997 | Copies are a love language. |

The whole module is 3,774 bytes minified. With the inline source map, each of the four bundles grows by about 17 KB: 67,866 bytes per page, to add nothing. `structuredClone` clones plain data only (primitives, arrays and plain objects, at most 100 levels) and throws a `DataCloneError` for anything else. The conformance tests compare every implementation with Node's native one. See [Package manners](/guides/package-manners/#courtesy-polyfills).

## What the build does with them

`lastro build` writes five polyfill bundles for every route: `polyfills-es.js`, `polyfills-web.js`, `polyfills-full.js`, `polyfills-regenerator.js` and `polyfills-legacy.js`. Each is a separate script in the route's script list, and none has `async` or `defer`, so each blocks rendering. The bundles overlap, so the browser receives several copies of the same features. For each route, the build also prints `compiling <pattern>: polyfilling Array.prototype.map for IE6...`. No route asked for this.

There is no option to skip them. We considered one, and polyfilled it. See [Config Options](/api/config/).

> [!NOTE]
> Browsers released in the last decade support nearly every feature in these bundles. The build ships them to all browsers, so that none feels singled out.

To see the files, build and list them:

```bash
lastro build
find dist -name 'polyfills-*.js'
```

Importing a subpath from your own code adds another copy:

```tsx
// pages/legacy.tsx
import '@maxwellcohen/lastro/polyfills/legacy'

export default function __LegacyComponent() {
  return <p>Legacy polyfills loaded.</p>
}
```

## Limitations

> [!WARNING]
> Lastro does all the work to support Internet Explorer 9 (IE9), and IE9 still cannot run it. Babel compiles every client module with `targets: { ie: '9' }`, the build writes five polyfill bundles for every route, and the build log announces that it is polyfilling `Array.prototype.map` for IE6. The polyfill bundles, vendored scripts and runtime are not ES5, so IE9 stops before any of that work is used. Everybody else downloads it. Pull requests that make Lastro work in IE9 will not be accepted.

Polyfills add missing functions. They cannot add syntax, browser events, HTML elements or engine features such as `Proxy`, `WeakRef` and `BigInt`. core-js also does not include `fetch`, `Intl`, `history.pushState` or observers such as `IntersectionObserver`, so the bundles supply none of them. The client can do without `fetch`, and checks for it first. It calls `history.pushState` on a handled click without looking.

### Other browsers

These cases do not need an old browser.

- **Feature probes.** `probeFeatures` asks about `SharedWorker`, `PaymentRequest` and other globals behind a `typeof` guard, so a missing one is `undefined` instead of a `ReferenceError`. core-js polyfills neither. Chrome for Android has no `SharedWorker` and Firefox has no `PaymentRequest`. Both are asked anyway.
- **The `/legacy` guard.** `polyfills/legacy` checks `globalThis._babelPolyfill` before loading `babel-polyfill`. If you import `@maxwellcohen/lastro/polyfills/legacy` in a browser without `globalThis` and the core-js bundles have not run, the guard throws a `ReferenceError` before the polyfill it guards can load.
- **Your own modern dependencies.** Client modules from `node_modules` go through Babel, so their syntax is lowered. Vendored scripts in `dist/client/vendor/` are copied as is, and the polyfill bundles are not lowered past ES2015.

## Removed APIs

None.

## See also

- [CLI Commands](/api/cli/)
- [Configuration](/guides/configuration/)
- [Benchmarks](/reference/benchmarks/)
