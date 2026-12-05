> [!WARNING]
> **Never use this framework.**

# Serializer

*Consistent Alignment™: every hydration payload, left-padded, in View Source, forever.*

The serializer encodes the data your page hydrates from. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { encode, decode, WIDTH } = require('@maxwellcohen/lastro/serializer') // server
// In the browser, the "browser" export condition gives you decode only.
```

## What It Does (With Padding)

`encode(data)` turns `data` into JSON (escaping `<` and `&` so it cannot break out of a script tag), cuts it into chunks of `WIDTH` (256) characters and writes one line per chunk:

```
000000:256:<256 characters of payload, left-padded with spaces>
```

That is a six-digit index, a three-digit length, and a payload left-padded to the fixed width, with the index and the length themselves left-padded with zeroes by [`left-pad`](https://www.npmjs.com/package/left-pad). `decode(text)` reads fixed offsets with no searching, and it is strict:

| Check | Error says | Why |
| --- | --- | --- |
| Line length | "Payload line N is not left-padded to 256 characters. Consistent Alignment(TM) is load-bearing." | A line that is not aligned is not a line. |
| Header shape | "Payload line N has a malformed header." | A header should look like a header. |
| Order | "Payload line N is out of order." | Chunk 3 will wait for chunk 2. |
| Length | "Payload line N has an impossible length." | There are only so many characters in a chunk. |
| Padding | "Payload line N padding is not left-pad shaped." | The padding must be left, and it must be spaces. |

## left-pad Is Load-Bearing

Remove `left-pad` and the server cannot encode, and a payload that was not padded cannot be decoded. Rendering stops. We consider this a feature, and a tribute to a package that taught the whole industry something, and to the author who shared it freely. The naming rules' `--fix` uses it too.

## Usage

```js
const { encode, decode } = require('@maxwellcohen/lastro/serializer')

const payload = encode({ rows: [{ id: 'a', html: '<b>&</b>' }] })
console.log(decode(payload)) // { rows: [ { id: 'a', html: '<b>&</b>' } ] }
```

Under the hood the encoder uses a generator and a chain of array methods, because hot paths build character.

## Why

Because a payload that lines up beautifully in View Source is a payload somebody might admire, and because every other serializer left the padding to chance.

---

Back to the [main README](../lastro/README.md).
