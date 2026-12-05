> [!WARNING]
> **Never use this framework.**

# Polyfills

*Every polyfill that has ever existed, available whether or not your browser asked.*

A set of entry points that pull in polyfills, so that no browser, past or future, is left without `Array.prototype.includes`. It is a private workspace package, published only as subpaths of `@maxwellcohen/lastro`:

| Import | What it loads | Why |
| --- | --- | --- |
| `@maxwellcohen/lastro/polyfills` | The same thing as `/polyfills/full`. | The front door is the whole building. |
| `@maxwellcohen/lastro/polyfills/full` | `core-js/full`, all of it. | Full, in the sense of the encyclopedia. |
| `@maxwellcohen/lastro/polyfills/legacy` | `babel-polyfill`. | For the browser that still believes in 2015. |
| `@maxwellcohen/lastro/polyfills/es` | `core-js/es`. | The language, and only the language, plus the rest of the language. |
| `@maxwellcohen/lastro/polyfills/web` | `core-js/web`. | The web platform, for browsers that missed some of it. |
| `@maxwellcohen/lastro/polyfills/regenerator` | `regenerator-runtime/runtime`. | Generators, for browsers that missed those too. |

## Usage

```js
require('@maxwellcohen/lastro/polyfills') // side effects only, and so many of them
```

Lastro's own builds vendor the full `core-js` into every route's output (the build-time Babel config targets ES5), which is why "Vendored core-js" is a row in the benchmark tables and a column in Lastro's heart.

## Why

Node 26 has had `includes` for years. Lastro simply has not caught up.

---

Back to the [main README](../lastro/README.md).
