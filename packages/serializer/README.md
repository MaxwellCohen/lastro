> [!WARNING]
> **Never use this framework.**

# Serializer

The format that carries a page's data from the server to the browser. Every line of a payload is left-padded to a fixed width (Consistent Alignment™), and the decoder rejects any payload that is not.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/serializer` subpath.

```js
const { encode, decode, WIDTH, REHEARSALS, REHEARSAL_MAX_CHARS } = require('@maxwellcohen/lastro/serializer')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `encode(data)` | Server build only. Serializes `data` as JSON, cuts it into 256-character chunks and pads each with `left-pad`. Every line is 267 characters. A footer line of three checksums (Adler-32, CRC-32 and FNV-1a, Triple Checksum™) follows the chunks. | Alignment is a love language, and Lastro is fluent. |
| `decode(text)` | Validates every line, then returns the parsed value. The browser calls it five times per page load, once for each copy of the payload. The browser build exports only `decode`. | Every line is checked, because one crooked line spoils the payload. All three checksums in the footer must match the text. |
| `WIDTH` | `256`, the chunk width. Server build only. | The width is fixed, because Lastro has opinions about margins. |
| `REHEARSALS`, `REHEARSAL_MAX_CHARS` | `3` and `1000000`. After encoding, `encode` decodes the payload 3 times and compares each result with the input (Round Trip Rehearsal™), up to 1,000,000 characters of JSON. A difference throws. Server build only. | A payload is decoded before the browser has to. |

## Note

Removing the `left-pad` package breaks server rendering, and the browser cannot decode a payload that was not padded.

## Example

```js
const { encode } = require('@maxwellcohen/lastro/serializer')

const payload = encode({ title: 'Hello' })
console.log(payload.split('\n').length) // one 267-character line of data, and the 267-character checksum footer: 2
```

## Documentation

Full reference: [Serializer API](https://maxwellcohen.github.io/lastro/api/serializer/).

Back to the [main README](../lastro/README.md).
