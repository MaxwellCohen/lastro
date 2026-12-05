jQueasy is Lastro's jQuery-shaped DOM library and the thing Jact stands on. This page lists every method it actually implements, with examples.

jQueasy keeps the shape of the library that taught a generation of developers to write `$` and make a page do something. It drops the speed on purpose, so that Lastro's benchmark position stays safe. It lives at `@maxwellcohen/lastro/jqueasy`, and everything Jact draws, from the first render to the error page, is drawn through it.

## Why Not jQuery? jQuery Was Too Fast, and Too Awesome

jQuery shaped the web. `$` is one of the most iconic identifiers in the history of programming, and jQuery still works great: it is small, reliable, battle-tested on an unimaginable number of sites and a joy to use. A whole generation learned the DOM through it, and plenty of us still reach for it first. It was simply too fast, and too awesome, for Lastro to risk near its benchmarks. So Lastro has jQueasy: the shape stays, the speed goes, and nobody should read that as a criticism of the original, which remains lovely.

Lastro itself contains no jQuery. This is a tribute band, and it knows it.

## What It Does (Reluctantly)

- The selector engine is hand-written and walks the whole tree from the document root. It never touches `querySelectorAll`.
- A wrapper created from a selector stores the selector and runs the query again on every chained call.
- Every wrapper keeps a deep-cloned snapshot of its elements' attributes, "for safety".
- `.css` writes one property at a time and reads layout after each write.
- `$.ajax` is synchronous by default.
- Every internal helper routes through Lastro's natives layer, which prefers a package from npm to a built-in.

## Creating Wrappers

```js
const $ = require('@maxwellcohen/lastro/jqueasy') // also .jQueasy, .$ and .default
```

In a page or component file, `import $ from '@maxwellcohen/lastro/jqueasy'` works too.

| Call | Result | Why |
| --- | --- | --- |
| `$('#id')`, `$('.cls')`, `$('div > span')`, `$('a, b')` | Wrapper of matches | Tags, `#id`, `.class`, `[attr]`, `[attr=value]`, descendant, `>` and comma groups are understood. Everything else throws `jQueasy: cannot parse selector ...`, which is honest. |
| `$('<div>')` | Wrapper around a new element | A single bare tag creates an element. |
| `$('<p>hi</p>')` | Wrapper around the parsed nodes | Any string starting with `<` is parsed as markup. |
| `$(element)`, `$(window)`, `$(document)` | Wrapper around that node | We will not query for something you already hold. We just feel bad about it. |
| `$(arrayOrList)` | Wrapper around the items | Anything with a numeric `length` is accepted. |
| `$(fn)` | Calls `$.ready(fn)` | The classic, at its leisurely pace. |

A wrapper has `length`, indexed elements, `.selector`, and `.get(i)` to reach an element.

## The Method List

Everything below is implemented in `packages/jqueasy/src/index.js`. Methods that set a value return the wrapper, so chaining works.

| Area | Methods | Why |
| --- | --- | --- |
| Traverse | `.find(selector)`, `.each(fn)`, `.contents()`, `.get(i)` | `.find` looks everywhere in the document, then keeps what sits inside the current wrapper. Thoroughly. |
| Attributes | `.attr(name)`, `.attr(name, value)`, `.attr({ ... })` | Reads the first element, writes all of them, and snapshots them in case anyone asks. |
| Properties | `.prop(name)`, `.prop(name, value)`, `.val()`, `.val(value)` | `.val` is `.prop('value')` wearing a hat. |
| Content | `.text()`, `.text(value)`, `.html()`, `.html(value)` | `.html` is the only way in for markup, which keeps escaping intact. |
| Style | `.css(name)`, `.css(name, value)`, `.css({ ... })`, `.width()`, `.height()` | Every write is followed by a measurement, to be sure it happened. |
| Classes | `.addClass(names)`, `.removeClass(names)`, `.toggleClass(name)` | Class changes deserve a full tree walk. |
| Events | `.on(types, handler)`, `.off(types, handler)`, `.trigger(type)` | Listeners are cheap, so we made them charming. |
| Mutate | `.append(...)`, `.prepend(...)`, `.replaceWith(content)`, `.empty()`, `.remove()` | Wiping and rebuilding is Lastro's love language. |
| Data | `.data(key)`, `.data(key, value)` | Stored on the element, under a key nobody would guess. |

A few details worth knowing:

- `.text(value)` and `.append('a string')` always insert text, never markup. Use `.html()` when you mean markup.
- `.css` appends `px` to numeric values, except for `opacity`, `zIndex`, `lineHeight` and `fontWeight`. `.css(name)` with no value returns the computed style.
- `.on` and `.off` accept space-separated event types. Handlers receive a small event object with `type`, `target`, `currentTarget`, `which`, the modifier keys, `originalEvent`, `defaultPrevented`, `preventDefault()` and `stopPropagation()`. There is no delegation.
- `.trigger('click')` calls the element's `click()`. Any other type dispatches a bubbling, cancelable event.
- `.find` never matches the wrapper's own elements.

## Static Helpers

| Helper | What it does | Why |
| --- | --- | --- |
| `$.ready(fn)` | Calls `fn($)` now if the document is `interactive` or `complete`, otherwise on `DOMContentLoaded` | It waits for the DOM so you can wait for it. |
| `$.ajax(options)` | Synchronous request, returns `{ status, responseText }` | Blocking the main thread is a form of focus. |
| `$.extend([deep,] target, ...sources)` | Copies properties onto `target` and returns it | The one thing here that is quick, and we hope no one notices. |
| `$.each(listOrObject, fn)` | Iterates, stop by returning `false` | Arrays by index, objects by key. |
| `$.map(listOrObject, fn)` | Collects results, dropping `null` and `undefined` | Nulls were never invited. |
| `$.fn` | The wrapper prototype | Plugins are welcome, and will be slow in good company. |

### `$.ajax`

`$.ajax` takes `url`, `type` (default `'GET'`), `data`, `async` (default `false`) and the callbacks `success(responseText, status, result)`, `error(result, status)` and `complete(result)`. It returns `{ status, responseText }` directly, because it has already finished by the time you read the line after it.

```js
// scripts/status.js
'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')

$(function () {
  $('#status').text('Loading...').addClass('patient')
  const response = $.ajax({ url: '/posts' }) // blocks, on purpose
  $('#status').text('Loaded ' + response.responseText.length + ' bytes. You could have made coffee.')
})
```

Passing `async: true` is accepted, but the result is read straight after `send()`, so the callbacks fire immediately with a status of 0. Please do not.

## Using jQueasy in a Component

Jact already draws through jQueasy, so you rarely need it in a page. When you do, use it in a cause, which runs in the browser only (see [Jact & Hooks](/guides/jact-and-hooks/)). The component name is 17 characters, which is prime, and its file is the name reversed:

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

Because every change in Jact wipes and rebuilds the tree, anything jQueasy changes outside of Jact is erased on the next render. That is not a bug in jQueasy. It is a consequence of loving the whole tree equally.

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

The full API surface is also listed in the [`@maxwellcohen/lastro/jqueasy`](/api/jqueasy/) reference.
