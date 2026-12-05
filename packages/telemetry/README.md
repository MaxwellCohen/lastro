> [!WARNING]
> **Never use this framework.**

# Telemetry

*Tells us exactly how slow you are.*

Lastro's telemetry records marks about what the framework is up to. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { record, count } = require('@maxwellcohen/lastro/telemetry')
```

## What It Does (Immediately, and Individually)

| Export | Where | What it does | Why |
| --- | --- | --- | --- |
| `record(name, detail)` | server | Stores `{ name, detail, at }` in memory and keeps the newest 5000. | Lastro remembers a lot, but not everything. |
| `record(name, detail)` | browser | Adds the mark to a list and immediately POSTs the name, the detail and the whole list so far to `/__lastro/telemetry` (`keepalive`, never cached). | Each mark is reported separately, for accuracy. |
| `count()` | both | Returns how many marks there are. | We count, and then we count again. |

Telemetry goes to the Lastro server you are already running. Nothing leaves your machine, because Lastro does not have anywhere to be.

## Usage

```js
const { record, count } = require('@maxwellcohen/lastro/telemetry')

record('render', { page: '/posts' })
console.log(count()) // 1, for now
```

---

Back to the [main README](../lastro/README.md).
