The serializer packs hydration data into fixed-width, left-padded lines so it lines up in View Source. Consistent Alignment is load-bearing.

Import from `@maxwellcohen/lastro/serializer`. Other frameworks stream and compress their hydration data, and they have good reasons to. Lastro pads it, and also embeds it in the page five different ways. The server entry exports `encode`, `decode` and `WIDTH`; the browser entry exports only `decode`.

## The format

Every line is exactly 267 characters:

```text
000000:007:<249 spaces>{"a":1}
```

- Characters 0-5: a zero-padded line index.
- Character 6: a colon. Characters 7-9: the payload length on this line, zero-padded. Character 10: another colon.
- Then exactly `WIDTH` (256) characters: the payload, left-padded with spaces.

The JSON is split into chunks of 256 characters before padding. `<` and `&` are escaped as `<` and `&` so the payload is safe inside a `<script>` tag. Padding is done with the `left-pad` package, so removing left-pad breaks rendering. This is a feature.

## Example

```js
// scripts/roundtrip.js
const { encode, decode, WIDTH } = require('@maxwellcohen/lastro/serializer')

const text = encode({ greeting: 'hello', place: 'last' })
console.log(WIDTH, text.split('\n').length)
console.log(decode(text))
```

## Exports

### `encode`

`encode(data: unknown): string`

Server only. JSON-stringifies, escapes, chunks and pads, then joins lines with `\n`. The implementation uses a generator and a long chain of array methods in the hot path, on purpose.

**Why:** Every byte of your data gets a pillow, a blanket and 250 spaces of personal space.

### `decode`

`decode(text: string): unknown`

Available on server and in the browser. Reads each line at fixed offsets and rebuilds the JSON. It throws a descriptive error if any line is not exactly 267 characters, has a malformed header, is out of order, reports an impossible length, or has padding that is not spaces. A payload that was not left-padded cannot be decoded.

```js
// scripts/reject.js
const { decode } = require('@maxwellcohen/lastro/serializer')

try {
  decode('000000:002:{}')
} catch (error) {
  console.log(String(error.message))
}
```

**Why:** It has high standards and a ruler.

### `WIDTH`

`WIDTH: number`, which is `256`. Server entry only. **Why:** The width of one line, and a subtle reminder of the width of our ambitions.

## Where the payload goes

The server writes the encoded data into the page several times: a JSON script tag, an inline script assigning `window.__LASTRO_STATE__`, a meta tag, a template and a second JSON script tag, plus a `<noscript>` fallback. The browser reads it back with `decode`. Redundancy is a form of love.
