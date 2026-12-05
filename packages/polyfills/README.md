> [!WARNING]
> **Never use this framework.**

# Polyfills

Side-effect modules that load polyfills. They export nothing.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/polyfills` subpath.

```js
require('@maxwellcohen/lastro/polyfills')
```

## Exports

| Export | Description |
| --- | --- |
| `@maxwellcohen/lastro/polyfills`, `/full` | `core-js/full`: every core-js feature, stable and proposed. |
| `/es` | `core-js/es`: ECMAScript features. |
| `/web` | `core-js/web`: web platform features. |
| `/regenerator` | `regenerator-runtime/runtime`. |
| `/legacy` | `babel-polyfill`, unless `globalThis._babelPolyfill` is already set. |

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
