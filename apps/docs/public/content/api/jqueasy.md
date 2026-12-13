In the browser, `$('#notice').text('Sold out')` writes plain text into the matching element. Leave off the argument to read it back. If the result is still “Sold out”, refreshing the page will do little for the bakery.

```ts
import $ from '@maxwellcohen/lastro/jqueasy'
```

jQueasy is the jQuery-shaped DOM library Jact uses to create, change and remove every node in the browser. [jQuery](https://jquery.com) remains the better library. This one borrowed the silhouette and left the engineering where it found it. Guide: [jQueasy](/guides/jqueasy/).

The module exports a function. `require('@maxwellcohen/lastro/jqueasy')` returns `$`, and the same function also answers to `$.$`, `$.jQueasy` and `$.default`, in case you forget which name you meant. It needs a DOM, so call it from `useCause`, event handlers or browser scripts.

## Behavior that affects performance

- A wrapper created from a selector re-queries the DOM from the document root on every chained call.
- The selector engine walks the whole tree recursively and never calls `querySelectorAll`. It has heard good things.
- `.css()` writes one property at a time and reads `offsetHeight` after every write, which forces the browser to lay the page out again and confirm it.
- Every wrapper stores a deep-cloned snapshot of its elements' attributes when it is created, in case the attributes change and someone asks what they used to be.
- `.find()` queries the whole document for the selector, then keeps the matches that are inside one of the wrapper's elements. Like finding your own keys by first collecting everyone's.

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

| `arg` | Result | Why |
| --- | --- | --- |
| Function | Shorthand for `$.ready(arg)`. Returns what `$.ready` returns (`undefined`). | A shortcut to `$.ready`, which also gives you nothing back. |
| Wrapper | Returned as is. | No work is created here, and jQueasy is not proud of it. |
| `'<tag>'` or `'<tag/>'` | A wrapper around a new element created with `document.createElement`. | A single tag, handled with the ceremony of a whole page. |
| String that starts with `<` | A wrapper around the nodes parsed from the markup. The markup is not sanitized. | Whatever is in the string gets in, including the parts a stranger wrote. |
| Any other string | A wrapper around the elements that match the selector. The wrapper remembers the selector. | The selector is kept, because it is going to be needed again. And again. |
| `window`, `document` or a node | A wrapper around that object. | No query is needed, and Lastro has not found a way to add one. |
| Array or array-like | A wrapper around a copy of the list. | Lastro copies the list, because it does not trust yours. |
| Anything else | An empty wrapper. | Nothing in, nothing out, and still a wrapper. |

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

**Behavior.** The request is synchronous by default and blocks the main thread until the server answers. `___ChainComponent` navigation uses it, so each click gets the thread's undivided attention.

> [!WARNING]
> With `async: true`, the callbacks run right after `send()`, before the response arrives. `status` is `0` at that point, so `error` is called.

### `secondGuesses`

```ts
function secondGuesses(): number
```

**Returns** how many string selections have differed from themselves since the page loaded.

**Behavior.** Selector Second Guess™: every `$(selector)` with a selector string (not markup, not an element) runs the selector engine twice and compares the two results element by element. The first result is used. The two can differ only if the DOM changed during the selection. A difference increments the counter and logs `jQueasy: second guess differs for <selector> (<n> then <m> elements). The first answer was used.` with `console.warn`, for the first 50 differences. The second run does not get a vote. See [Runtime courtesies](/guides/runtime-courtesies/#selector-second-guess).

### `fn`

The wrapper prototype, so `$.fn.name = function () {}` adds a method to every wrapper.

## Wrapper methods

Methods that set a value return the wrapper. Methods that get a value read from the first matched element. Wrappers created from a selector run the query again before each method call.

| Method | Description | Why |
| --- | --- | --- |
| `.each(fn)` | Calls `fn.call(el, index, el)` for each element. Return `false` to stop. | One at a time, so no element feels batched. |
| `.find(selector)` | Matches inside the wrapper's elements. Returns a new wrapper without a stored selector. | Looks everywhere first, then remembers where you asked. |
| `.contents()` | Wrapper around the child nodes of each element, text nodes included. | It is what is on the inside that counts, and we count slowly. |
| `.attr(name, value?)` | Gets an attribute (`null` if absent), or sets one. Accepts an object of names and values. | One attribute at a time, with feeling. |
| `.prop(name, value?)` | Gets or sets a DOM property. | Properties are attributes who made it. |
| `.val(value?)` | Shorthand for `.prop('value', value?)`. | A shortcut, so it goes through the longer method. |
| `.text(value?)` | Gets the concatenated `textContent`, or sets `textContent` to `String(value)`. | Safe by default, like a helmet on a tortoise. |
| `.html(value?)` | Gets the first element's `innerHTML`, or sets `innerHTML` on each. The only method that parses markup. | It believes every tag you tell it. |
| `.css(name, value?)` or `.css(map)` | Gets a computed style, or sets styles. Numbers get `px`, except for names that match `opacity`, `zIndex`, `lineHeight` or `fontWeight`. | Every write is followed by a measurement, to be sure it happened. |
| `.width()`, `.height()` | `offsetWidth` and `offsetHeight` of the first element, or the inner size of `window`. | Measuring is how Lastro says hello. |
| `.addClass(names)`, `.removeClass(names)` | Edits `className`. Names are space separated. | Class changes deserve a full tree walk. |
| `.toggleClass(name)` | Adds or removes one class name. | Whatever the class was doing, Lastro would like it to stop. |
| `.on(types, handler)` | Adds listeners. `types` is space separated. `handler` is called with the element as `this` and a wrapped event. | Each event is gift-wrapped before your handler is allowed to see it. |
| `.off(types, handler?)` | Removes listeners of those types, or only `handler`. | Leave out the handler and everyone of that type has to go. |
| `.trigger(type)` | Calls `.click()` for `click`. Otherwise dispatches a bubbling, cancelable `Event`. | Clicks get the real thing. Everything else gets a reenactment. |
| `.append(...content)`, `.prepend(...content)` | Adds nodes, wrappers, arrays or strings. Strings become text nodes, never markup. | Put a tag in a string and the visitor gets to read it. |
| `.replaceWith(content)` | Inserts the content before each element, then removes the element. | The old element stays long enough to meet its replacement. |
| `.empty()` | Removes every child. | The children are removed. The parent is expected to carry on. |
| `.remove()` | Removes each element from its parent. | It is the parent who has to do it. |
| `.data(key, value?)` | Gets or sets a value stored on the element object. | A diary with no lock. |
| `.get(i)` | The raw element at index `i`. | The way out. Anything done to the raw element happens at normal speed. |

The wrapped event passed to handlers has `type`, `target`, `currentTarget`, `which`, `metaKey`, `ctrlKey`, `shiftKey`, `altKey`, `originalEvent`, `defaultPrevented`, `preventDefault()` and `stopPropagation()`.

> [!NOTE]
> Appended nodes are moved, not cloned. When one node is appended to several elements, only the last one keeps it.

## Removed APIs

jQueasy has no removed exports. Methods that jQuery has and jQueasy does not, such as `.animate`, `.closest`, `.siblings`, `.show` and `.hide`, are undefined, and calling them throws a `TypeError`. The absence is intentional. Whatever you hoped to hide will have to be seen.

## See also

- [jQueasy guide](/guides/jqueasy/)
- [Jact](/api/jact/)
- [Router](/api/router/)
