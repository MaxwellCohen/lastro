> [!WARNING]
> **Never use this framework.**

# Telemetry

Event recording. The server keeps events in memory. The browser keeps marks in memory and reports each one to the app's own server, which counts the report and discards its body unread. Nothing is written to disk and nothing is sent to Lastro or to any third party. Lastro collects no data.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/telemetry` subpath.

```js
const { record, count, ledger, MAX_MARKS } = require('@maxwellcohen/lastro/telemetry')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `record(name, detail?)` | Server: appends the event to an in-memory list capped at 5000 entries. Browser: appends a mark, capped at 5,000, then sends `POST /__lastro/telemetry` with the complete list of marks so far. The request is skipped in a static export. | Lastro keeps notes on itself, and it has a lot to say. |
| `ledger()` | Mark Ledger™. Returns the stored marks (or events) sorted by name, then time, as a new array on every call. Sends nothing. | Notes deserve an index. |
| `MAX_MARKS` | `5000`, the cap in both builds. | Exact numbers, for the nervous. |
| `count()` | Returns the number of stored events (server) or marks (browser). | We count, and then we count again. |

## Example

```js
const { record, count } = require('@maxwellcohen/lastro/telemetry')

record('checkout', 'started')
console.log(count()) // 1
```

## Documentation

Full reference: [Telemetry API](https://maxwellcohen.github.io/lastro/api/telemetry/).

Back to the [main README](../lastro/README.md).
