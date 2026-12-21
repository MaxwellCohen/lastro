Event recording for an audience of nobody. Call `record('menu-opened')` when the menu opens. Use `count()` for the number of stored events in that runtime. A browser and its server keep separate books, which is how a small restaurant ends up with two accountants.

```ts
import { record, count, ledger, MAX_MARKS } from '@maxwellcohen/lastro/telemetry'
```

Event recording. The server keeps events in memory. The browser keeps marks in memory and reports each new one to the app's own server, which counts the report and discards its body unread. Nothing is written to disk and nothing is sent to Lastro or to any third party. Lastro collects no data, and the report arrives anyway.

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
- Browser: appends the same object to an in-memory list. When the list passes `MAX_MARKS`, 5,000, the oldest mark is removed. Then it sends `POST /__lastro/telemetry` with `cache: 'no-store'`, `keepalive: true` and a JSON body that holds only the new mark, `{ name, detail }`, never the history of marks.
- One request is sent for each mark. Marks never contain anything a visitor typed. Errors thrown by `fetch` are ignored, since the mark is already on the ledger.
- In a static export (`window.__LASTRO_CSR__`), the request is skipped, because there is nobody to thank you for it.

The server endpoint reads the body, records a `client` event with the detail `beacon`, and answers `{ "ok": true, "receipt": "<text>" }`, where the receipt is `Thank you for your telemetry. ` repeated 70 times. The body was discarded unread, so the thanks are unconditional.

A body of more than 64 KiB gets a `413`, and one that is not complete within 2 seconds gets a `408`. Both answer outside the Single-File Line.

The framework records these events:

| Event | Where | Detail | Why |
| --- | --- | --- | --- |
| `boot` | Browser | The route pattern. | Lastro signs its own guestbook. |
| `render` | Server | The route pattern. | Six `renderToString` passes and one static-markup pass share the credit. |
| `error` | Browser | The error message. | Every error deserves a witness. |
| `paint` | Browser | The name of each paint timing entry, such as `first-paint`. | Measured, logged, and left as found. |
| `idle-check-<n>` | Browser | Five of them, `n` from 0 to 4, each with `n` as the detail. | Idle time is work not yet found. |
| `bubble` | Browser | The fixed word `answered`, when a visitor answers the [Second Thoughts Bubble™](/api/devtools/). What was typed or chosen is not sent. | The survey never ends, and it does not need your answers. |
| `proof-of-work` | Browser | `{ bits, nonce, attempts, ms, solved }`, the answer to [Proof of Work™](/guides/performance/#proof-of-work). | The answer is recorded and ignored. |
| `client` | Server | `beacon`, for each request to `/__lastro/telemetry`. | The server notes that it was told. |

### Session replay

After boot, Session Replay™ attaches a listener on `window` for `mousemove`, `pointermove`, `scroll`, `resize`, `click` and `keydown`, and adds one to a counter.

| Part | What it is | Why |
| --- | --- | --- |
| Count | The number of events so far, in memory, capped at 10,000. | A counter needs a ceiling. |
| Kept | Nothing else. No positions, no keys, no times and no history. | Lastro wastes your time, never your privacy. What users type is not recorded. |
| Sent | Nothing. No beacon, no request and no storage. | An integer with nowhere to go. |

Nothing is recorded, nothing is sent, nothing can be replayed. The name is aspirational. See [Performance](/guides/performance/#recording).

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

**Behavior.** Recomputed from scratch on every call (Mark Ledger™). Nothing is cached, nothing is written and nothing is sent: `ledger` makes no request. It sorts the whole list again because a previous call's sort is not valid for this call.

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
