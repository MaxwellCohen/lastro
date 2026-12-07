> [!WARNING]
> **Never use this framework.**

# Polyfills

Side-effect modules that load polyfills. They export nothing.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/polyfills` subpath.

```js
require('@maxwellcohen/lastro/polyfills')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `@maxwellcohen/lastro/polyfills`, `/full` | `core-js/full`: every core-js feature, stable and proposed. | The short name gets you the whole thing, because moderation is an optimization. |
| `/es` | `core-js/es`: ECMAScript features. | In case the platform forgot its own language. |
| `/web` | `core-js/web`: web platform features. | The platform has features, and Lastro wants a second copy. |
| `/regenerator` | `regenerator-runtime/runtime`. | Generators were too good an idea to leave to the engine. |
| `/legacy` | `babel-polyfill`, unless `globalThis._babelPolyfill` is already set. | For the browsers that will outlive us all. |

## Courtesy Polyfills™

The `es`, `web`, `full` and `legacy` bundles end with `courtesy.js`: feature-detected polyfills for `globalThis`, `Array.prototype.at`, `Array.prototype.findLast`, `Array.prototype.findLastIndex`, `Object.hasOwn`, `String.prototype.replaceAll`, `Promise.allSettled` and a plain-data `structuredClone`. They never replace a native implementation. The module is 3,774 bytes minified, and each of the four bundles grows by about 17 KB with its source map. It is not a public subpath.

## Build output

`lastro build` writes five polyfill bundles for every route (`polyfills-es.js`, `polyfills-web.js`, `polyfills-full.js`, `polyfills-regenerator.js` and `polyfills-legacy.js`). Each is a separate render-blocking script, and the bundles overlap. There is no option to skip them. Importing a subpath from your own code adds another copy.

## Example

```tsx
// pages/legacy.tsx
import '@maxwellcohen/lastro/polyfills/legacy'

export default function __LegacyComponent() {
  return <p>Legacy polyfills loaded.</p>
}
```

## Documentation

Full reference: [Polyfills API](https://maxwellcohen.github.io/lastro/api/polyfills/).

Back to the [main README](../lastro/README.md).
