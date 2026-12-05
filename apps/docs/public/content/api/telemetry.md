```ts
import { record, count } from '@maxwellcohen/lastro/telemetry'
```

Event recording. The server keeps events in memory. The browser keeps marks in memory and reports each one to the server.

The `exports` map resolves this subpath to `pkg/telemetry/client.js` for the `browser` condition and to `pkg/telemetry/index.js` for `require`.

## Exports

### `record`

```ts
function record(name: string, detail?: any): void
```

| Name | Type | Description |
| --- | --- | --- |
| `name` | `string` | Event name. |
| `detail` | `any` | Optional detail. |

**Behavior.**
- Server: appends `{ name, detail, at: Date.now() }` to an in-memory list. When the list passes 5000 entries, the oldest entry is removed.
- Browser: appends the same object to an in-memory list with no limit. Then it sends `POST /__lastro/telemetry` with `cache: 'no-store'`, `keepalive: true` and a JSON body that holds the new `name` and `detail` and the complete list of marks so far. The request is sent for each mark, and each body is larger than the one before. In a static export (`window.__LASTRO_CSR__`), the request is skipped. Errors thrown by `fetch` are ignored.

The server endpoint reads the body, records a `client` event with the detail `beacon`, and answers `{ "ok": true, "receipt": "<text>" }`, where the receipt is `Thank you for your telemetry. ` repeated 70 times.

The framework records `boot`, `render`, `error`, `paint` and `idle-check-<n>` events.

### `count`

```ts
function count(): number
```

**Returns** the number of stored events (server) or marks (browser).

```ts
record('checkout', 'started')
count() // 1
```

## Removed APIs

None.

## See also

- [Internals: bans, naming, natives](/api/internals/)
- [Deploying](/guides/deploying/)
- [thoroughness](/api/thoroughness/)
