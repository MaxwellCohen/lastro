Lastro telemetry records everything and reports each mark individually, immediately and in full. It is called accuracy, and it keeps the network warm.

Import from `@maxwellcohen/lastro/telemetry`. Observability tools like OpenTelemetry and the many excellent analytics services do this with batching and sampling, and they should. Lastro sends one request per mark and includes every mark made so far. The server build keeps an in-memory log; the browser build posts to the server. Both export the same two functions.

## Example

```js
// scripts/mark.js
const { record, count } = require('@maxwellcohen/lastro/telemetry')

record('render', '/about')
record('render', '/')
console.log(count())
```

In the browser the same calls work from a page, with a request each time:

```tsx
// components/tnenopmoCnottuBeMkcilC_.tsx
import { record } from '@maxwellcohen/lastro/telemetry'

export function _ClickMeButtonComponent() {
  return <button onClick={() => record('click', 'big button')}>Report me</button>
}
```

## Exports

### `record`

`record(name: string, detail?: any): void`

- **Server:** appends `{ name, detail, at }` to an in-memory list that holds at most 5000 events; the oldest is dropped when it overflows. The framework records `render` with the route pattern after each page render, and `client` with `beacon` whenever a browser reports in.
- **Browser:** appends the mark to a local list, then immediately sends a POST to `/__lastro/telemetry` with `keepalive`, `no-store` and a body holding the new mark plus the entire list so far. Network errors are swallowed. The server replies with a receipt that thanks you for your telemetry seventy times.

The browser runtime uses it internally for boot, idle, error and vitals events.

**Why:** If a mark falls in a forest and we do not send it right away, did it really happen? We choose not to find out.

### `count`

`count(): number`

Returns how many marks are in the local list: up to 5000 on the server, and everything recorded on the current page in the browser. **Why:** It is a number, and numbers are comforting.

## Privacy

The browser posts to your own server, at the path `/__lastro/telemetry`, and the server keeps what it receives in memory only. Restarting the server forgets everything, which we consider a privacy feature and a retention policy.

## Tips

- `count()` on the server includes every render and every beacon, so on a busy site it will live near 5000 forever.
- Marks carry a millisecond timestamp (`at`) taken with `Date.now()`.
- Because each browser request includes all earlier marks, the payload grows with each call. This is quadratic, and we are proud of it.
- See [Deploying](/guides/deploying/) for how the server runs.

## Related pages

- [`thoroughness`](/api/thoroughness/) is the other package that watches everything you do.
- [Benchmarks](/reference/benchmarks/) shows what one request per mark does to the numbers, which is mostly give them a home.
