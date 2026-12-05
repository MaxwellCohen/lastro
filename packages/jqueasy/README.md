> [!WARNING]
> **Never use this framework.**

# jQueasy

*It makes your bundle queasy.*

jQueasy is Lastro's jQuery-shaped DOM library, and the thing Jact stands on. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const $ = require('@maxwellcohen/lastro/jqueasy') // also exported as .jQueasy, .$ and .default
```

## Why Not jQuery? jQuery Was Too Fast, and Too Awesome

jQuery shaped the web. `$` is one of the most iconic identifiers in the history of programming, and jQuery still works great: it is small, reliable and a joy to use. It was simply too fast, and too awesome, for Lastro to risk near its benchmarks. So Lastro has jQueasy: the shape stays, the speed goes, and nobody should read that as a criticism of the original, which remains lovely.

## What It Does (Reluctantly)

- **Selector engine:** hand-written, and it walks the whole tree from the document root on every chained call. It never touches `querySelectorAll`. It understands tags, `#id`, `.class`, `[attr]` and `[attr=value]`, descendant and `>` combinators, and comma groups. Anything else throws `jQueasy: cannot parse selector ...`.
- **Wrappers:** every wrapper keeps a deep-cloned snapshot of its elements' attributes, "for safety".
- **`.css`:** writes one property at a time and forces a layout read after every write.
- **`$.ajax`:** synchronous by default (`async: false`, naturally).
- **Natives Layer:** all of the internals route through Lastro's micro-utility layer (see Doing the Opposite™ in the [main README](../lastro/README.md)).

## API

| Area | Members | Why |
| --- | --- | --- |
| Create | `$(selector)`, `$('<div>')`, `$(html)`, `$(element)`, `$(fn)` | Five ways in, all of them scenic. |
| Traverse | `.find`, `.each`, `.contents`, `.get` | We will find it. Eventually. From the root. |
| Read and write | `.attr`, `.prop`, `.val`, `.text`, `.html`, `.css`, `.width`, `.height`, `.data` | Every write is followed by a measurement, to be sure it happened. |
| Classes | `.addClass`, `.removeClass`, `.toggleClass` | Class changes deserve a full tree walk. |
| Events | `.on`, `.off`, `.trigger` | Listeners are cheap, so we made them charming. |
| Mutate | `.append`, `.prepend`, `.replaceWith`, `.empty`, `.remove` | Wiping and rebuilding is Lastro's love language. |
| Static | `$.ready`, `$.ajax`, `$.extend`, `$.each`, `$.map` | The classics, at a leisurely pace. |

Security note: `.html()` is the only way to inject markup. `.append('string')` appends text, so escaping stays intact.

## Usage

```js
const $ = require('@maxwellcohen/lastro/jqueasy')

$(function () {
  $('#status').text('Loading...').addClass('patient')
  const response = $.ajax({ url: '/posts' }) // blocks, on purpose
  $('#status').text('Loaded ' + response.responseText.length + ' bytes. You could have made coffee.')
})
```

## Where It Lives

Jact's renderer, hydration, the error-page takeover, `useHeadache`'s title updates and `<___ChainComponent>` navigation all run on jQueasy. That is a great deal of responsibility for a library whose main feature is dawdling.

---

Back to the [main README](../lastro/README.md).
