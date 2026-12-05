jQueasy is Lastro's jQuery-shaped library. It keeps the shape of jQuery, which is wonderful, and drops the speed, which is the whole point.

Import it from `@maxwellcohen/lastro/jqueasy`. jQuery shaped the modern web, `$` is iconic, and it still works great today; we owe it more than we can say. Lastro could not risk that much awesome near its benchmarks, so jQueasy is a loving imitation with a hand-written selector engine and a lot of unnecessary work. Jact's renderer, hydration, the error-page takeover and [`___ChainComponent`](/api/router/) navigation all run on it. The guide version of this page is [jQueasy](/guides/jqueasy/).

## What makes it queasy

- A wrapper created from a selector re-queries the DOM from the document root on every chained call.
- The selector engine walks the whole tree recursively and never touches `querySelectorAll`. It supports tags, `*`, `#id`, `.class`, `[attr]`, `[attr=value]`, descendant and child (`>`) combinators, and comma lists.
- `.css()` writes one property at a time and reads layout after every write.
- Every wrapper keeps a deep-cloned snapshot of its elements' attributes, for safety.
- Security: `.html()` is the only way to inject markup. `.append('string')` appends text, never HTML.

jQueasy needs a DOM, so use it from `useCause`, event handlers or scripts that run in the browser.

## The wrapper

`$(selector | html | element | array | function)` returns a wrapper. A function is shorthand for `$.ready`. A string beginning with `<` is parsed as markup; `'<div>'` creates one element.

| Method | What it does | Why |
| --- | --- | --- |
| `.each(fn)` | Calls `fn(index, element)` for each match; return `false` to stop. | Because looping is the only honest work. |
| `.find(selector)` | Descendants of the matches, found by searching the whole document first. | We like to check everyone. |
| `.contents()` | Child nodes, text included. | It is what is on the inside that counts, and we count slowly. |
| `.attr(name, value?)` | Gets or sets an attribute; accepts an object. | One attribute at a time, with feeling. |
| `.prop(name, value?)` | Gets or sets a DOM property. | Properties are attributes who made it. |
| `.val(value?)` | Gets or sets `value`. | Small, but we found a way to make it a call chain. |
| `.text(value?)` | Gets or sets text content. | Safe by default, like a helmet on a tortoise. |
| `.html(value?)` | Gets or sets inner HTML. The only way in for markup. | You asked for it, and we wrote it in the log. |
| `.css(name, value?)` or `.css({...})` | Sets styles, reading layout after each write. | Measure twice, cut twice, measure again. |
| `.width()` / `.height()` | Offset size of the first match (window size for `window`). | A number, at a price. |
| `.addClass(names)` / `.removeClass(names)` / `.toggleClass(name)` | Edits `className`. | Class is permanent, and we rewrite it every time. |
| `.on(types, handler)` / `.off(types, handler?)` | Adds or removes listeners, space-separated types allowed. | We listen to everything, sequentially. |
| `.trigger(type)` | Clicks or dispatches an event. | Making things happen since the first day. |
| `.append(...)` / `.prepend(...)` | Adds text, nodes or wrappers. | Strings are text, because we have seen the alternative. |
| `.replaceWith(content)` | Swaps the matches for new content. | A fresh start, repeated often. |
| `.empty()` / `.remove()` | Clears children, or detaches the matches. | Our favorite verbs. |
| `.data(key, value?)` | Stores arbitrary data on elements. | A diary with no lock. |
| `.get(i)` | Returns the raw element at an index. | An escape hatch, which we pretend not to see. |

## Exports

### `$`

The function itself. `require('@maxwellcohen/lastro/jqueasy')` returns it, and it is also exported as `$`, `default` and `jQueasy`.

```tsx
// components/tnenopmoCgnidaoL_.tsx
import $ from '@maxwellcohen/lastro/jqueasy'
import { useCause } from '@maxwellcohen/lastro/jact'

export function _LoadingComponent() {
  useCause(() => {
    $('#status').text('Loaded, eventually').addClass('done')
  }, [])
  return <p id="status">Loading, thoroughly</p>
}
```

**Why:** The dollar sign, but the exchange rate is unfavorable.

### `jQueasy`

The same function, under its full name. **Why:** For when you want people to know exactly who did this.

### `default`

The same function, as the default export, so `import $ from` works with the bundled tsconfig. **Why:** It is the default because there is no alternative.

### `ready`

`$.ready(fn)`. Calls `fn($)` when the document is interactive or complete, or on `DOMContentLoaded` otherwise. `$(fn)` does the same. **Why:** Ready is a state of mind, and ours is a lengthy one.

### `extend`

`$.extend([deep], target, ...sources)`. Copies properties onto `target`; pass `true` first for a deep merge of plain objects. **Why:** It extends your code, and also your deploy times.

### `each`

`$.each(collection, fn)`. Iterates arrays by index and objects by key, calling `fn.call(item, key, item)`. Return `false` to stop. **Why:** The first loop anyone learns, now with extra steps.

### `map`

`$.map(collection, fn)`. Returns the non-null results of `fn`, for arrays or objects. **Why:** We know where everything is, and we still take the long way.

### `ajax`

`$.ajax({ url, type?, data?, success?, error?, complete? })`. A synchronous XMLHttpRequest, by default and by policy (`async: false`). It returns `{ status, responseText }` and calls `success` on any 2xx status and `error` otherwise. [`___ChainComponent`](/api/router/) uses it to fetch the next page.

```tsx
// components/tnenopmoCgniP____.tsx
import $ from '@maxwellcohen/lastro/jqueasy'
import { useCause } from '@maxwellcohen/lastro/jact'

export function ____PingComponent() {
  useCause(() => {
    const result = $.ajax({ url: '/__lastro/telemetry', type: 'POST', data: '{}' })
    $('#ping').text('Status ' + result.status)
  }, [])
  return <p id="ping">Pinging, sternly</p>
}
```

**Why:** It blocks the main thread so that you can be sure the request finished, and so can the user, staring.

### `fn`

`$.fn`, the wrapper prototype, so you can add your own methods the way plugin authors have for years. **Why:** A plugin point, in a framework that discourages plugins.
