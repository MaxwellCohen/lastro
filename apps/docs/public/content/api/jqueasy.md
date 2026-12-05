```ts
import $ from '@maxwellcohen/lastro/jqueasy'
```

jQueasy is the jQuery-shaped DOM library that Jact uses to create, change and remove every node in the browser. Its method names and chaining follow jQuery. The guide version of this page is [jQueasy](/guides/jqueasy/).

The module exports a function. `require('@maxwellcohen/lastro/jqueasy')` returns `$`, and the same function is also available as `$.$`, `$.jQueasy` and `$.default`. It needs a DOM, so call it from `useCause`, event handlers or browser scripts.

## Behavior that affects performance

- A wrapper created from a selector re-queries the DOM from the document root on every chained call.
- The selector engine walks the whole tree recursively and never calls `querySelectorAll`.
- `.css()` writes one property at a time and reads `offsetHeight` after every write, which forces layout each time.
- Every wrapper stores a deep-cloned snapshot of its elements' attributes when it is created.
- `.find()` queries the whole document for the selector, then keeps the matches that are inside one of the wrapper's elements.

> [!NOTE]
> The selector engine supports tags, `*`, `#id`, `.class`, `[attr]`, `[attr=value]`, the descendant combinator, the child combinator (`>`) and comma lists. Pseudo-classes and sibling combinators are not supported and throw a parse error.

## Exports

### `$`

```ts
function $(arg: string | Function | Element | Window | Document | ArrayLike<Element> | JQ): JQ
```

| Name | Type | Description |
| --- | --- | --- |
| `arg` | see below | What to wrap. |

The `arg` forms:

| `arg` | Result |
| --- | --- |
| Function | Shorthand for `$.ready(arg)`. Returns what `$.ready` returns (`undefined`). |
| Wrapper | Returned as is. |
| `'<tag>'` or `'<tag/>'` | A wrapper around a new element created with `document.createElement`. |
| String that starts with `<` | A wrapper around the nodes parsed from the markup. The markup is not sanitized. |
| Any other string | A wrapper around the elements that match the selector. The wrapper remembers the selector. |
| `window`, `document` or a node | A wrapper around that object. |
| Array or array-like | A wrapper around a copy of the list. |
| Anything else | An empty wrapper. |

**Returns** a wrapper with `length`, numeric indexes, `selector`, `els` and `snapshot`.

**Throws** `jQueasy: cannot parse selector <selector>` when a selector is not supported by the selector engine.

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

### `jQueasy`

The same function as `$`.

### `ready`

```ts
$.ready(fn: ($: typeof $) => void): void
```

| Name | Type | Description |
| --- | --- | --- |
| `fn` | `($) => void` | Called with `$`. |

**Behavior.** Calls `fn($)` immediately if `document.readyState` is `complete` or `interactive`. Otherwise it registers a `DOMContentLoaded` listener.

### `extend`

```ts
$.extend(target: object, ...sources: object[]): object
$.extend(deep: true, target: object, ...sources: object[]): object
```

| Name | Type | Description |
| --- | --- | --- |
| `deep` | `true` | Optional first argument. Merges plain objects recursively. |
| `target` | `object` | Receives the properties. |
| `sources` | `object[]` | Own enumerable keys are copied. `null` and `undefined` sources are skipped. |

**Returns** `target`.

### `each`

```ts
$.each<T>(collection: T[] | object, fn: (key: number | string, value: any) => void | false): typeof collection
```

**Behavior.** Calls `fn.call(value, key, value)` for each item. Arrays are walked by index and objects by own key. Returning `false` stops the loop. **Returns** `collection`.

### `map`

```ts
$.map<T, R>(collection: T[] | object, fn: (value: T, key: number | string) => R | null | undefined): R[]
```

**Behavior.** Calls `fn(value, key)` for each item and collects the results. `null` and `undefined` results are dropped. Arrays that are returned are not flattened.

### `ajax`

```ts
$.ajax(options: {
  url: string
  type?: string
  async?: boolean
  data?: any
  success?: (text: string, status: number, result: object) => void
  error?: (result: object, status: number) => void
  complete?: (result: object) => void
}): { status: number; responseText: string }
```

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `url` | `string` | none | Request URL. |
| `type` | `string` | `'GET'` | HTTP method. |
| `async` | `boolean` | `false` | Passed to `XMLHttpRequest.open`. |
| `data` | `any` | `null` | Request body. |
| `success` | `Function` | none | Called for status 200 to 299. |
| `error` | `Function` | none | Called for any other status. |
| `complete` | `Function` | none | Called after `success` or `error`. |

**Returns** `{ status, responseText }`.

**Behavior.** The request is synchronous by default and blocks the main thread until the server answers. `___ChainComponent` navigation uses it.

> [!WARNING]
> With `async: true`, the callbacks run right after `send()`, before the response arrives. `status` is `0` at that point, so `error` is called.

### `fn`

The wrapper prototype, so `$.fn.name = function () {}` adds a method to every wrapper.

## Wrapper methods

Methods that set a value return the wrapper. Methods that get a value read from the first matched element. Wrappers created from a selector run the query again before each method call.

| Method | Description |
| --- | --- |
| `.each(fn)` | Calls `fn.call(el, index, el)` for each element. Return `false` to stop. |
| `.find(selector)` | Matches inside the wrapper's elements. Returns a new wrapper without a stored selector. |
| `.contents()` | Wrapper around the child nodes of each element, text nodes included. |
| `.attr(name, value?)` | Gets an attribute (`null` if absent), or sets one. Accepts an object of names and values. |
| `.prop(name, value?)` | Gets or sets a DOM property. |
| `.val(value?)` | Shorthand for `.prop('value', value?)`. |
| `.text(value?)` | Gets the concatenated `textContent`, or sets `textContent` to `String(value)`. |
| `.html(value?)` | Gets the first element's `innerHTML`, or sets `innerHTML` on each. The only method that parses markup. |
| `.css(name, value?)` or `.css(map)` | Gets a computed style, or sets styles. Numbers get `px`, except for names that match `opacity`, `zIndex`, `lineHeight` or `fontWeight`. |
| `.width()`, `.height()` | `offsetWidth` and `offsetHeight` of the first element, or the inner size of `window`. |
| `.addClass(names)`, `.removeClass(names)` | Edits `className`. Names are space separated. |
| `.toggleClass(name)` | Adds or removes one class name. |
| `.on(types, handler)` | Adds listeners. `types` is space separated. `handler` is called with the element as `this` and a wrapped event. |
| `.off(types, handler?)` | Removes listeners of those types, or only `handler`. |
| `.trigger(type)` | Calls `.click()` for `click`. Otherwise dispatches a bubbling, cancelable `Event`. |
| `.append(...content)`, `.prepend(...content)` | Adds nodes, wrappers, arrays or strings. Strings become text nodes, never markup. |
| `.replaceWith(content)` | Inserts the content before each element, then removes the element. |
| `.empty()` | Removes every child. |
| `.remove()` | Removes each element from its parent. |
| `.data(key, value?)` | Gets or sets a value stored on the element object. |
| `.get(i)` | The raw element at index `i`. |

The wrapped event passed to handlers has `type`, `target`, `currentTarget`, `which`, `metaKey`, `ctrlKey`, `shiftKey`, `altKey`, `originalEvent`, `defaultPrevented`, `preventDefault()` and `stopPropagation()`.

> [!NOTE]
> Appended nodes are moved, not cloned. When one node is appended to several elements, only the last one keeps it.

## Removed APIs

jQueasy has no removed exports. Methods that jQuery has and jQueasy does not, such as `.animate`, `.closest`, `.siblings`, `.show` and `.hide`, are undefined, and calling them throws a `TypeError`.

## See also

- [jQueasy guide](/guides/jqueasy/)
- [Jact](/api/jact/)
- [Router](/api/router/)
