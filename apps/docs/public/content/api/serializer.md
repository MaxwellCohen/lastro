The format that carries a page's data from the server to the browser. In Node, `decode(encode({ ticket: 7 })).ticket` gives you `7`, by way of 534 characters. If a saved payload fails to decode, check whether anything trimmed its spaces. They are load-bearing.

```ts
import { encode, decode, WIDTH, REHEARSALS, REHEARSAL_MAX_CHARS } from '@maxwellcohen/lastro/serializer'
```

Every line of a payload is left-padded to a fixed width, and the decoder rejects any payload that is not. JSON would have worked, and it is in there somewhere.

The `exports` map resolves this subpath to `pkg/serializer/client.js` for the `browser` condition and to `pkg/serializer/index.js` for `require`. The browser build exports only `decode`.

## Payload format

A payload is a list of lines separated by `\n`. Each line is exactly 267 characters:

| Characters | Content | Why |
| --- | --- | --- |
| 0 to 5 | Zero-padded line index. | Six digits of index, because five would have been reckless. |
| 6 | `:` | A colon, for punctuation's sake. |
| 7 to 9 | Zero-padded length of the chunk (1 to 256). | Three digits of length, padded, because Lastro does not do the short version. |
| 10 | `:` | Another colon, in case the first one felt lonely. |
| 11 to 266 | The chunk, left-padded with spaces to 256 characters. | Left-padded, so the payload lines up in View Source, the only place anyone looks. |

The chunks, joined together, are the JSON text of the data. The rest is presentation.

After the last chunk comes one more line, the checksum footer (Triple Checksum™). It is padded on the left to 267 characters like every other line, and has no index:

| Characters | Content | Why |
| --- | --- | --- |
| Last 36 | `checksums:` and three lowercase hexadecimal numbers of eight digits each, separated by `:`: Adler-32, CRC-32 and FNV-1a of the JSON text. | Two could disagree, and then who would decide? |
| Before them | Spaces. | The footer lines up too. |

See [Package manners](/guides/package-manners/#triple-checksum).

## Exports

### `encode`

```ts
function encode(data: any): string
```

| Name | Type | Description |
| --- | --- | --- |
| `data` | `any` | A JSON-serializable value. |

**Returns** the payload string.

**Behavior.** Server build only. The value is passed to `JSON.stringify`, then `<` is replaced with `<` and `&` with `&`. The JSON is cut into 256-character chunks, and each chunk is padded with the `left-pad` package. The padding makes the payload larger than the JSON by up to 267 characters per 256-character chunk. The checksum footer adds one more 267-character line.

Before it returns, `encode` rehearses the payload (Round Trip Rehearsal™): it decodes it `REHEARSALS` times, 3, and compares each result with the input as JSON reads it (`undefined` properties are gone, a `Date` is its ISO string). Payloads whose JSON is longer than `REHEARSAL_MAX_CHARS` characters, 1,000,000, are not rehearsed. The largest payloads go on without one, which is when nerves are worst.

**Throws**

| Condition | Error | Why |
| --- | --- | --- |
| `data` is `undefined` or a function | A `TypeError`, because `JSON.stringify` returns `undefined` for those. | There is nothing to align. |
| A decoded rehearsal differs from the input | An `Error`: `Round Trip Rehearsal(TM) failed on run <n> of 3: the decoded payload differs from the input.` A value whose `toJSON` returns something new on every call does this. | The payload was checked before anyone else had to. |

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

**Behavior.** Reads fixed offsets, with no searching. Every line is validated before its chunk is used. When the last line is a checksum footer, it is removed first, and all three checksums are verified against the joined JSON text before `JSON.parse` runs. A payload without a footer is accepted and not checked. The browser calls `decode` five times per page load, once for each copy of the payload in the document. See [Internals](/api/internals/).

**Throws**

| Condition | Message | Why |
| --- | --- | --- |
| A line is not 267 characters long | `Payload line <i> is not left-padded to 256 characters. Consistent Alignment(TM) is load-bearing.` | Lastro measures every line, and the line always loses. |
| The index or length is not six or three digits, or a `:` is missing | `Payload line <i> has a malformed header.` | Headers are the first impression, and Lastro is strict about those. |
| The index does not equal the line number | `Payload line <i> is out of order.` | Lines have a place in the queue, and Lastro will wait for them. |
| The length is below 1 or above 256 | `Payload line <i> has an impossible length.` | A chunk cannot be longer than the width, or shorter than something. |
| The padding contains a character other than a space | `Payload line <i> padding is not left-pad shaped.` | Only left-pad is allowed to pad, and Lastro knows its handwriting. |
| One or more checksums in the footer disagree with the text | `Triple Checksum(TM) failed: <names> disagreed with the payload footer.` `<names>` lists every algorithm that disagreed, in the order `Adler-32`, `CRC-32`, `FNV-1a`. | The error names every algorithm that objected, so that none can later claim it did not know. |

`JSON.parse` errors from the joined text are not caught.

> [!WARNING]
> Removing the `left-pad` package breaks server rendering, and the browser cannot decode a payload that was not padded. We have made ourselves depend on `left-pad` with our eyes open.

### `WIDTH`

`256`. The chunk width. Server build only.

### `REHEARSALS`

`3`. How many times `encode` decodes a payload before it returns it. Server build only.

### `REHEARSAL_MAX_CHARS`

`1000000`. The most characters of JSON that `encode` rehearses. A larger payload gets its footer and no rehearsal. Server build only.

## Removed APIs

None.

## See also

- [Internals: bans, naming, natives](/api/internals/)
- [thoroughness](/api/thoroughness/)
- [Config Options](/api/config/)
