```ts
import { record, count, ledger, MAX_MARKS } from '@maxwellcohen/lastro/telemetry'
```

Event recording. The server keeps events in memory. The browser keeps marks in memory and reports each one to the app's own server, which counts the report and discards its body unread. Nothing is written to disk and nothing is sent to Lastro or to any third party. Lastro collects no data.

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
- Browser: appends the same object to an in-memory list. When the list passes `MAX_MARKS`, 5,000, the oldest mark is removed. Then it sends `POST /__lastro/telemetry` with `cache: 'no-store'`, `keepalive: true` and a JSON body that holds the new `name` and `detail` and the complete list of marks so far (at most 5,000). The request is sent for each mark, and each body is larger than the one before, until it holds 5,000 marks. In a static export (`window.__LASTRO_CSR__`), the request is skipped. Errors thrown by `fetch` are ignored.

The server endpoint reads the body, records a `client` event with the detail `beacon`, and answers `{ "ok": true, "receipt": "<text>" }`, where the receipt is `Thank you for your telemetry. ` repeated 70 times.

The framework records these events:

| Event | Where | Detail | Why |
| --- | --- | --- | --- |
| `boot` | Browser | The route pattern. | Lastro notes when it arrived. |
| `render` | Server | The route pattern. | Every render is counted, seven of them per request. |
| `error` | Browser | The error message. | Every error deserves a witness. |
| `paint` | Browser | The name of each paint timing entry, such as `first-paint`. | We measure ourselves daily. |
| `idle-check-<n>` | Browser | Five of them, `n` from 0 to 4, each with `n` as the detail. | Idle time is work not yet found. |
| `bubble` | Browser | The text of an answer to the [Second Thoughts Bubble™](/api/devtools/). | The survey never ends. |
| `proof-of-work` | Browser | `{ bits, nonce, attempts, ms, solved }`, the answer to [Proof of Work™](/guides/performance/#proof-of-work). | The answer is recorded and ignored. |
| `client` | Server | `beacon`, for each request to `/__lastro/telemetry`. | The server notes that it was told. |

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

### `ledger`

```ts
function ledger(): Array<{ name: string; detail: any; at: number }>
```

**Returns** a new array of every mark held in memory (browser) or every event (server), sorted by `name` in code-unit order and then by `at`. Marks with the same name and time keep the order in which they were recorded. The marks are copies: changing one changes nothing in telemetry.

**Behavior.** Recomputed from scratch on every call (Mark Ledger™). Nothing is cached, nothing is written and nothing is sent: `ledger` makes no request.

```ts
record('paint', 'first-paint')
record('boot', '/')
ledger().map((mark) => mark.name) // ['boot', 'paint']
```

### `MAX_MARKS`

```ts
const MAX_MARKS: 5000
```

The most marks (browser) or events (server) that are kept. The oldest is dropped first. See [Package manners](/guides/package-manners/#mark-ledger).

## Removed APIs

None.

## See also

- [Internals: bans, naming, natives](/api/internals/)
- [Deploying](/guides/deploying/)
- [thoroughness](/api/thoroughness/)
