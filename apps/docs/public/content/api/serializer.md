```ts
import { encode, decode, WIDTH } from '@maxwellcohen/lastro/serializer'
```

The format that carries a page's data from the server to the browser. Every line of a payload is left-padded to a fixed width, and the decoder rejects any payload that is not.

The `exports` map resolves this subpath to `pkg/serializer/client.js` for the `browser` condition and to `pkg/serializer/index.js` for `require`. The browser build exports only `decode`.

## Payload format

A payload is a list of lines separated by `\n`. Each line is exactly 267 characters:

| Characters | Content |
| --- | --- |
| 0 to 5 | Zero-padded line index. |
| 6 | `:` |
| 7 to 9 | Zero-padded length of the chunk (1 to 256). |
| 10 | `:` |
| 11 to 266 | The chunk, left-padded with spaces to 256 characters. |

The chunks, joined together, are the JSON text of the data.

## Exports

### `encode`

```ts
function encode(data: any): string
```

| Name | Type | Description |
| --- | --- | --- |
| `data` | `any` | A JSON-serializable value. |

**Returns** the payload string.

**Behavior.** Server build only. The value is passed to `JSON.stringify`, then `<` is replaced with `<` and `&` with `&`. The JSON is cut into 256-character chunks, and each chunk is padded with the `left-pad` package. The padding makes the payload larger than the JSON by up to 267 characters per 256-character chunk.

**Throws** a `TypeError` when `data` is `undefined` or a function, because `JSON.stringify` returns `undefined` for those.

```ts
decode(encode({ title: 'Hello' })) // { title: 'Hello' }
```

### `decode`

```ts
function decode(text: string): any
```

| Name | Type | Description |
| --- | --- | --- |
| `text` | `string` | A payload produced by `encode`. |

**Returns** the parsed value.

**Behavior.** Reads fixed offsets, with no searching. Every line is validated before its chunk is used. The browser calls `decode` five times per page load, once for each copy of the payload in the document. See [Internals](/api/internals/).

**Throws**

| Condition | Message |
| --- | --- |
| A line is not 267 characters long | `Payload line <i> is not left-padded to 256 characters. Consistent Alignment(TM) is load-bearing.` |
| The index or length is not six or three digits, or a `:` is missing | `Payload line <i> has a malformed header.` |
| The index does not equal the line number | `Payload line <i> is out of order.` |
| The length is below 1 or above 256 | `Payload line <i> has an impossible length.` |
| The padding contains a character other than a space | `Payload line <i> padding is not left-pad shaped.` |

`JSON.parse` errors from the joined text are not caught.

> [!WARNING]
> Removing the `left-pad` package breaks server rendering, and the browser cannot decode a payload that was not padded.

### `WIDTH`

`256`. The chunk width. Server build only.

## Removed APIs

None.

## See also

- [Internals: bans, naming, natives](/api/internals/)
- [thoroughness](/api/thoroughness/)
- [Config Options](/api/config/)
