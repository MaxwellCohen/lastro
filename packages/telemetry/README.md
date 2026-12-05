> [!WARNING]
> **Never use this framework.**

# Telemetry

Event recording. The server keeps events in memory. The browser keeps marks in memory and reports each one to the server.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/telemetry` subpath.

```js
const { record, count } = require('@maxwellcohen/lastro/telemetry')
```

## Exports

| Export | Description |
| --- | --- |
| `record(name, detail?)` | Server: appends the event to an in-memory list capped at 5000 entries. Browser: appends a mark with no limit, then sends `POST /__lastro/telemetry` with the complete list of marks so far. The request is skipped in a static export. |
| `count()` | Returns the number of stored events (server) or marks (browser). |

## Example

```js
const { record, count } = require('@maxwellcohen/lastro/telemetry')

record('checkout', 'started')
console.log(count()) // 1
```

## Documentation

Full reference: [Telemetry API](https://maxwellcohen.github.io/lastro/api/telemetry/).

Back to the [main README](../lastro/README.md).
