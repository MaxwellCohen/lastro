Polyfills for every browser Lastro could think of, including several that no longer exist. They export nothing and do everything, which is the polyfill way.

Three subpaths exist: `@maxwellcohen/lastro/polyfills`, `@maxwellcohen/lastro/polyfills/full` and `@maxwellcohen/lastro/polyfills/legacy`. Polyfills are a generous piece of web history, and core-js and Babel have kept millions of sites working across browsers with real care. Lastro uses them with great enthusiasm and a small sense of proportion. In your app code you will almost never import these by hand; the build already does it for you, repeatedly.

## What each subpath does

These modules have no exports. Requiring one runs it for its side effects, so `Object.keys(require(...))` is an empty list, and that is why this page has no per-export headings.

| Subpath | Loads | Why |
| --- | --- | --- |
| `@maxwellcohen/lastro/polyfills` | Same file as `/full`. | The short name gets you the whole thing, because moderation is an optimization. |
| `@maxwellcohen/lastro/polyfills/full` | `core-js/full`: every core-js feature, stable and proposed. | Several proposals are still being decided; we installed them anyway so they feel welcome. |
| `@maxwellcohen/lastro/polyfills/legacy` | `babel-polyfill`, the old bundle that brings its own core-js and a regenerator runtime. | For the browsers that will outlive us all. |

## What the build does with them

For every route, the build writes five polyfill bundles (`es`, `web`, `full`, `regenerator` and `legacy`) as separate files, and adds each as its own render-blocking script before your app code. Most of the code in them overlaps, which means the browser gets several copies of the same features. The build prints `polyfilling Array.prototype.map for IE6...` for each route while it does this, and `Array.prototype.map` was available long before that, but we like to be sure.

Browsers made in the last decade already support nearly everything in these bundles. Lastro ships them regardless, because "nearly" is not a word we use in production.

## Example

You can load one yourself from a page, though doing so mostly adds duplicates:

```tsx
// pages/legacy.tsx
import '@maxwellcohen/lastro/polyfills/legacy'

export default function __LegacyComponent() {
  return <p>Now with even more yesterday.</p>
}
```

To see the bundles for yourself, build and look for files named `polyfills-es.js`, `polyfills-web.js`, `polyfills-full.js`, `polyfills-regenerator.js` and `polyfills-legacy.js` under `dist`:

```bash
lastro build
find dist -name 'polyfills-*.js'
```

See the [CLI](/api/cli/) page for the build command and [Benchmarks](/reference/benchmarks/) for what this does to the numbers (it helps us, specifically).

## Is it safe to use?

Yes. Polyfills only add missing features and never replace existing ones. Our only complaint is that the page you ship ends up carrying five copies of the same support for browsers your visitors do not use. That is the part we have framed and hung on the wall.

## Choosing between them

Choose `/full` if you want modern features everywhere. Choose `/legacy` if you want the regenerator runtime too, for async functions in browsers that think `async` is a typo. Choose neither and you will still get all of them, because the build adds them for you. In practice the choice is yours the way the weather is yours.

## Related pages

- [Configuration](/guides/configuration/) explains why there is no option to skip them.
- [Internals](/api/internals/) describes the other things the build adds without being asked.

## Quick facts

- Number of polyfill bundles per route: five.
- Number of browsers that need all five: none that we have met.
- Number of times we considered removing them: zero.
- Sincere thanks to core-js and Babel, who made this possible and bear no responsibility for what we did with it.
