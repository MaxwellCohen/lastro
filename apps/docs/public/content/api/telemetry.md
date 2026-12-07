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

### Session replay

After boot, the browser build sends a second kind of report. It is not part of the `record` API. A listener on `window` handles `mousemove`, `pointermove`, `scroll`, `resize`, `click` and `keydown`. For each event it appends an entry to a history, and calls `navigator.sendBeacon('/__lastro/telemetry', body)` before the next event is handled. Lastro calls this Session Replay™.

| Part | What it is | Why |
| --- | --- | --- |
| `name` | `replay` | The endpoint still records a `client` event with the detail `beacon`. |
| `events` | The last 500 entries, oldest first. Each has `type` and `at` (`Date.now()`), and `x` and `y` where they apply: the pointer position, the scroll offset or the window size. | A replay needs a past. |
| `keydown` | `type` and `at` only. Never the key, the code or the target. | Lastro is rude, never harmful. What users type is not recorded. |
| Rate | One beacon per event. No throttling or batching. | A pointer that moves 60 times a second deserves 60 beacons a second. |
| Size | Each body holds the history so far, so it grows until it holds 500 events. | Each beacon should stand on its own. |
| URL | `/__lastro/telemetry` under the base path. | The app's own origin is the only place Lastro sends anything. |

In a static export there is no endpoint, so each beacon gets a `404`. The page ignores it and keeps recording. See [Performance](/guides/performance/#recording).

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
