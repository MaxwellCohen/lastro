To mark a status message as ready, give it `id="status"` and call `$('#status').addClass('ready')` inside `useCause` after mount. The browser now has an element to select. On the server, the dollar sign is mostly a statement about operating costs.

jQueasy is Lastro's jQuery-shaped DOM library. [jQuery](https://jquery.com) remains the small, fast, battle-tested original. This guide lists every method jQueasy implements while failing to be that.

It keeps the familiar `$` API and none of the speed. It lives at `@maxwellcohen/lastro/jqueasy`. Everything Jact renders, from the first paint to the error page, goes through it, because a slow library should at least be consistent.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- Familiarity with jQuery's `$` API helps. Lastro contains no jQuery code.

## How it works

- The selector engine is hand-written and walks the whole tree from the document root. It never calls `querySelectorAll`.
- Every `$(selector)` runs twice and the two results are compared (see [Selector Second Guess](/guides/runtime-courtesies/#selector-second-guess)).
- A wrapper created from a selector stores the selector and runs the query again on every chained call.
- Every wrapper keeps a deep-cloned snapshot of its elements' attributes, for safety. The only code that reads it is the test that checks it is there.
- `.css` writes one property at a time and reads layout after each write.
- `$.ajax` is synchronous by default.
- Internal helpers go through Lastro's natives layer, which prefers an npm package to a built-in. The built-in is right there. The package has its own maintainer and a changelog.

> [!NOTE]
> jQuery is smaller, faster and better tested. jQueasy borrowed the silhouette and left the engineering behind.

## Create wrappers

```js
const $ = require('@maxwellcohen/lastro/jqueasy') // also .jQueasy, .$ and .default
```

In a page or component file, `import $ from '@maxwellcohen/lastro/jqueasy'` works too.

| Call | Result | Why |
| --- | --- | --- |
| `$('#id')`, `$('.cls')`, `$('div > span')`, `$('a, b')` | Wrapper of matches. Tags, `#id`, `.class`, `[attr]`, `[attr=value]`, descendant, `>` and comma groups are supported. Any other selector throws `jQueasy: cannot parse selector ...`. | Supported selectors are parsed twice, for the second opinion. Unsupported ones get a straight answer the first time. |
| `$('<div>')` | Wrapper around a new element. A single bare tag creates an element. | A single tag, treated with the ceremony of a whole page. |
| `$('<p>hi</p>')` | Wrapper around the parsed nodes. Any string starting with `<` is parsed as markup. | No second guess. Markup is taken at its word. |
| `$(element)`, `$(window)`, `$(document)` | Wrapper around that node. | You already have the element, so there is nothing to search for. The selector engine takes this personally. |
| `$(arrayOrList)` | Wrapper around the items. Anything with a numeric `length` is accepted. | Anything with a length is welcome. The strict standards were all spent on selectors. |
| `$(fn)` | Calls `$.ready(fn)`. | The classic, at its leisurely pace. |

A wrapper has `length`, indexed elements, `.selector`, and `.get(i)` to reach an element.

## Methods

Everything below is implemented in `packages/jqueasy/src/index.js`. Methods that set a value return the wrapper, so chaining works.

| Area | Methods | Notes | Why |
| --- | --- | --- | --- |
| Traverse | `.find(selector)`, `.each(fn)`, `.contents()`, `.get(i)` | `.find` searches the whole document, then keeps the matches inside the current wrapper. | We will find it. Eventually. From the root. |
| Attributes | `.attr(name)`, `.attr(name, value)`, `.attr({ ... })` | Reads the first element and writes all of them. | Reading one attribute through a selector searches the document twice: once to see that the element is there, and once to ask it. |
| Properties | `.prop(name)`, `.prop(name, value)`, `.val()`, `.val(value)` | `.val` is `.prop('value')`. | Properties are attributes who made it. |
| Content | `.text()`, `.text(value)`, `.html()`, `.html(value)` | `.html` is the only way to insert markup. | Safe by default, like a helmet on a tortoise. |
| Style | `.css(name)`, `.css(name, value)`, `.css({ ... })`, `.width()`, `.height()` | Every write is followed by a layout read. | It measures the element after every write, adds the heights together and does nothing with the total. |
| Classes | `.addClass(names)`, `.removeClass(names)`, `.toggleClass(name)` | Each call walks the tree to resolve the wrapper. | A small change, so it gets a large search. |
| Events | `.on(types, handler)`, `.off(types, handler)`, `.trigger(type)` | No event delegation. | Every element gets a listener of its own. We could not ask them to share. |
| Mutate | `.append(...)`, `.prepend(...)`, `.replaceWith(content)`, `.empty()`, `.remove()` | Jact calls `.empty()` and `.append()` on every update. | Jact has two ideas about how to update a page, and this row contains both. |
| Data | `.data(key)`, `.data(key, value)` | Stored on the element. | A diary with no lock. |

- `.text(value)` and `.append('a string')` always insert text, never markup. Use `.html()` when you mean markup.
- `.css` appends `px` to numeric values, except for `opacity`, `zIndex`, `lineHeight` and `fontWeight`. `.css(name)` with no value returns the computed style.
- `.on` and `.off` accept space-separated event types. Handlers receive a small event object with `type`, `target`, `currentTarget`, `which`, the modifier keys, `originalEvent`, `defaultPrevented`, `preventDefault()` and `stopPropagation()`.
- `.trigger('click')` calls the element's `click()`. Any other type dispatches a bubbling, cancelable event.
- `.find` never matches the wrapper's own elements.

## Static helpers

| Helper | What it does | Why |
| --- | --- | --- |
| `$.ready(fn)` | Calls `fn($)` now if the document is `interactive` or `complete`, otherwise on `DOMContentLoaded`. | It waits for the DOM so you can wait for it. |
| `$.ajax(options)` | Synchronous request. Returns `{ status, responseText }`. | Blocking the main thread is a form of focus. |
| `$.extend([deep,] target, ...sources)` | Copies properties onto `target` and returns it. | The one thing here that is quick, and we hope no one notices. |
| `$.each(listOrObject, fn)` | Iterates arrays by index and objects by key. Return `false` to stop. | It stops when told `false`. Nothing else here takes a hint. |
| `$.map(listOrObject, fn)` | Collects results, dropping `null` and `undefined`. | Nulls were never invited. |
| `$.fn` | The wrapper prototype, for plugins. | Plugins are welcome, and will be slow in good company. |

### `$.ajax`

`$.ajax` takes `url`, `type` (default `'GET'`), `data`, `async` (default `false`) and the callbacks `success(responseText, status, result)`, `error(result, status)` and `complete(result)`. It returns `{ status, responseText }` directly, because it has already finished by the time you read the line after it.

```js
// scripts/status.js
'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')

$(function () {
  $('#status').text('Loading...').addClass('patient')
  const response = $.ajax({ url: '/posts' }) // blocks, on purpose
  $('#status').text('Loaded ' + response.responseText.length + ' bytes.')
})
```

Passing `async: true` is accepted, but the result is read straight after `send()`, so the callbacks fire immediately with a status of 0. Avoid `async: true`. It is the one time jQueasy is in a hurry, and it leaves without the response.

## Use jQueasy in a component

Jact already draws through jQueasy, so you rarely need it in a page. When you do, use it in a cause, which runs in the browser only (see [Jact and hooks](/guides/jact-and-hooks/)). The component name is 17 characters, which is prime, and its file is the name reversed, which is the rule:

```tsx
// components/tnenopmoCsutatS__.tsx
import { useCause } from '@maxwellcohen/lastro/jact'
import $ from '@maxwellcohen/lastro/jqueasy'

export function __StatusComponent({ text }: { text: string }) {
  useCause(() => {
    $('#status').attr('data-checked', 'yes').addClass('patient')
  }, [text])
  return <p id="status">{text}</p>
}
```

> [!WARNING]
> Every update in Jact empties and rebuilds the tree, so anything jQueasy changes outside Jact is erased on the next render. Write to the DOM, then watch the next render take it away.

```tsx
// pages/status.tsx
import { __StatusComponent } from '../components/tnenopmoCsutatS__'

export default function HomeComponent() {
  return (
    <main>
      <__StatusComponent text="Checked, eventually" />
    </main>
  )
}
```

## Next steps

- [Jact and hooks](/guides/jact-and-hooks/): how Jact uses jQueasy.
- [`@maxwellcohen/lastro/jqueasy`](/api/jqueasy/): the API reference.
- [Routing](/guides/routing/): `___ChainComponent` uses `$.ajax` for every navigation.
- [Runtime courtesies](/guides/runtime-courtesies/#selector-second-guess): every selector runs twice.
