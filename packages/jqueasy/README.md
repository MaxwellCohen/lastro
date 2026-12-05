> [!WARNING]
> **Never use this framework.**

# jQueasy

jQueasy is Lastro's jQuery-shaped DOM library. Jact uses it to create, change and remove every node in the browser. The method names and chaining follow jQuery. jQuery is small, reliable and a pleasure to use, so use [jQuery](https://jquery.com). jQueasy keeps its shape and drops its speed.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/jqueasy` subpath.

```js
const $ = require('@maxwellcohen/lastro/jqueasy') // also exported as $.$, $.jQueasy and $.default
```

## Exports

| Export | Description |
| --- | --- |
| `$(arg)` | Wraps a selector, markup string, element, window, document, array or function. A function is shorthand for `$.ready`. |
| `$.ready(fn)` | Calls `fn($)` immediately if the document is `complete` or `interactive`, otherwise on `DOMContentLoaded`. |
| `$.extend([deep], target, ...sources)` | Copies own enumerable properties onto `target`. |
| `$.each(collection, fn)`, `$.map(collection, fn)` | Iterate arrays by index and objects by own key. Returning `false` from `each` stops the loop. |
| `$.ajax(options)` | Synchronous by default (`async: false`). Blocks the main thread. Returns `{ status, responseText }`. |
| `$.fn` | The wrapper prototype. `$.fn.name = function () {}` adds a method to every wrapper. |
| Wrapper methods | `.each`, `.find`, `.contents`, `.attr`, `.prop`, `.val`, `.text`, `.html`, `.css`, `.width`, `.height`, `.addClass`, `.removeClass`, `.toggleClass`, `.on`, `.off`, `.trigger`, `.append`, `.prepend`, `.replaceWith`, `.empty`, `.remove`, `.data` and `.get`. |

## Behavior

- A wrapper created from a selector re-queries the DOM from the document root on every chained call.
- The selector engine is hand-written. It walks the whole tree and never calls `querySelectorAll`. It supports tags, `*`, `#id`, `.class`, `[attr]`, `[attr=value]`, descendant and `>` combinators, and comma lists. Other selectors throw `jQueasy: cannot parse selector <selector>`.
- `.css()` writes one property at a time and reads `offsetHeight` after every write.
- Every wrapper stores a deep-cloned snapshot of its elements' attributes.
- `.html()` is the only method that parses markup. `.append('string')` appends text.

Methods that jQuery has and jQueasy does not, such as `.animate`, `.closest`, `.siblings`, `.show` and `.hide`, are undefined.

## Example

```tsx
// components/tnenopmoCgnidaoL_.tsx
import $ from '@maxwellcohen/lastro/jqueasy'
import { useCause } from '@maxwellcohen/lastro/jact'

export function _LoadingComponent() {
  useCause(() => {
    $('#status').text('Loaded').addClass('done')
  }, [])
  return <p id="status">Loading</p>
}
```

## Documentation

Full reference: [jQueasy API](https://maxwellcohen.github.io/lastro/api/jqueasy/).

Back to the [main README](../lastro/README.md).
