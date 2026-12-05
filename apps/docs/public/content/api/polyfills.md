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

## Removed APIs

None.

## See also

- [CLI Commands](/api/cli/)
- [Configuration](/guides/configuration/)
- [Benchmarks](/reference/benchmarks/)
