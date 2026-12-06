```ts
import '@maxwellcohen/lastro/polyfills'
```

Side-effect modules that load polyfills. They export nothing, so `Object.keys(require(...))` is an empty list and this page has no per-export sections.

## Subpaths

| Subpath | Loads | Why |
| --- | --- | --- |
| `@maxwellcohen/lastro/polyfills` | The same file as `/full`. | The short name gets you the whole thing, because moderation is an optimization. |
| `@maxwellcohen/lastro/polyfills/full` | `core-js/full`: every core-js feature, stable and proposed. | Several proposals are still being decided; we installed them anyway so they feel welcome. |
| `@maxwellcohen/lastro/polyfills/es` | `core-js/es`: ECMAScript features. | ECMAScript features, in case the platform forgot its own language. |
| `@maxwellcohen/lastro/polyfills/web` | `core-js/web`: web platform features. | The platform has features, and Lastro wants a second copy. |
| `@maxwellcohen/lastro/polyfills/regenerator` | `regenerator-runtime/runtime`. | Generators were too good an idea to leave to the engine. |
| `@maxwellcohen/lastro/polyfills/legacy` | `babel-polyfill`, unless `globalThis._babelPolyfill` is already set. | For the browsers that will outlive us all. |

The `legacy` check exists because `babel-polyfill` throws when it is loaded twice, and [`___ChainComponent`](/api/router/) navigation runs scripts again in the same window.

## What the build does with them

`lastro build` writes five polyfill bundles for every route: `polyfills-es.js`, `polyfills-web.js`, `polyfills-full.js`, `polyfills-regenerator.js` and `polyfills-legacy.js`. Each is a separate script in the route's script list, and none has `async` or `defer`, so each blocks rendering. The bundles overlap, so the browser receives several copies of the same features. For each route, the build also prints `compiling <pattern>: polyfilling Array.prototype.map for IE6...`.

There is no option to skip them. See [Config Options](/api/config/).

> [!NOTE]
> Browsers released in the last decade support nearly every feature in these bundles. The build ships them to all browsers.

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
> Lastro does all the work to support Internet Explorer 9 (IE9), and IE9 still cannot run it. Babel compiles every client module with `targets: { ie: '9' }`, the build writes five polyfill bundles for every route, and the build log announces that it is polyfilling `Array.prototype.map` for IE6. The polyfill bundles, vendored scripts and runtime are not ES5, so IE9 stops before any of that work is used. We are not looking for IE9 fixes. Pull requests that make Lastro work in IE9 will not be accepted.

Polyfills add missing functions. They cannot add syntax, browser events, HTML elements or engine features such as `Proxy`, `WeakRef` and `BigInt`. core-js also does not include `fetch`, `Intl`, `history.pushState` or observers such as `IntersectionObserver`, and Lastro's client uses all of them.

### Internet Explorer 9

The scripts in a route's script list run in order. In IE9 the page fails at the first step that can fail, and then at every step after it.

| Step | What IE9 does | Source | Why |
| --- | --- | --- | --- |
| `polyfills-es.js`, `-web.js`, `-full.js`, `-regenerator.js`, `-legacy.js` | `SyntaxError` on the first character. Nothing is polyfilled. | `bundlePolyfills` in `build/assets.js` runs esbuild with `target: 'es2015'`, so each bundle opens with `(()=>{`. | The polyfills arrived for IE9 in a syntax IE9 had to be polyfilled to read. |
| `vendor/async.js` | `SyntaxError`. `async` is never defined. | `async` 3 ships `function apply(fn, ...args)`, copied as is. | Rest parameters are a rest from support. |
| `registry.js`, `run.js` | They parse and run. `__lastro.boot` requests `modules.json` and waits for `x.onload`. | `fetchAsync` in `client-runtime/registry.js`. | IE9's `XMLHttpRequest` has no `onload` event. That arrived in IE10. The request succeeds and nobody hears about it. |
| Route modules | Never requested. | The waterfall starts from the `onload` above. | The modules are ES5, and IE9 could have read every one of them. |

The result:

- **Server rendering:** the server markup stays on screen and never hydrates. Links still work as plain links.
- **Static export (`render: 'client'`):** the empty shell and the loading screen stay forever. The loading screen uses flexbox, `inset`, `min()` and custom properties, none of which IE9 supports, so it is not laid out as intended.
- **Everywhere:** the receipt `<iframe hidden>` is visible, because IE9 ignores the `hidden` attribute. The fonts are WOFF2, which IE9 cannot load, so text waits out the `font-display: block` period and then uses the fallback font. `.lastro-badge` uses `display: flex` and `gap`.

### Other browsers

These cases do not need an old browser.

- **Bare globals in `probeFeatures`.** The probe reads `SharedWorker`, `PaymentRequest` and other globals without `typeof`. A browser that lacks one throws a `ReferenceError` and the page never mounts, for example Chrome for Android (no `SharedWorker`) and Firefox (no `PaymentRequest`). core-js polyfills neither, so loading all five bundles changes nothing.
- **The `/legacy` guard.** `polyfills/legacy` checks `globalThis._babelPolyfill` before loading `babel-polyfill`. If you import `@maxwellcohen/lastro/polyfills/legacy` in a browser without `globalThis` and the core-js bundles have not run, the guard throws a `ReferenceError` before the polyfill it guards can load.
- **Your own modern dependencies.** Client modules from `node_modules` go through Babel, so their syntax is lowered. Vendored scripts in `dist/client/vendor/` are copied as is, and the polyfill bundles are not lowered past ES2015.

### Checking a build

Parse every client script as ES5, which is what IE9 accepts:

```bash
lastro build
for f in $(find dist -name '*.js' -not -path 'dist/server/*'); do
  npx --yes acorn@8 --ecma5 --silent "$f" 2>/dev/null || echo "not ES5: $f"
done
```

In the starter, this lists the five polyfill bundles in each route and `vendor/async.js`. Every compiled module passes.

## Removed APIs

None.

## See also

- [CLI Commands](/api/cli/)
- [Configuration](/guides/configuration/)
- [Benchmarks](/reference/benchmarks/)
