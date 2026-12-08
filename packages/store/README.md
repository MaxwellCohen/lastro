> [!WARNING]
> **Never use this framework.**

# Store

Global state with Global State Hygiene™. Every read returns a deep clone. Every write clones the whole state, appends the previous state to a history capped at 1,000 entries, and notifies every listener twice. No selectors, no batching, no equality checks.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/store` subpath.

```js
const { createStore } = require('@maxwellcohen/lastro/store')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `createStore(initial?)` | Returns `{ read, write, listen, history, minutes }`. `initial` must be a plain object and survive a JSON round trip. | Somebody has to own the state, and it should not be you. |
| `read()` | Returns a new deep clone of the state. | Shared references are a trust exercise. |
| `write(patch)` | Clones the state, applies the top-level patch, pushes the previous state onto the history, and calls every listener twice with a fresh clone. | Nobody should have to decide who cares about a change. |
| `listen(listener)` | Adds a listener and returns a function that removes it. | Everyone hears everything. |
| `history()` | Returns clones of the previous states, oldest first, at most 1,000. | The cap is documented, which is more than most pasts are. |
| `minutes()` | Write Minutes™. One line per write, such as `Write 14: 3 keys considered, 1 changed, 2 listeners told twice.`, written before any listener is called, oldest first, at most 1,000. | Every write deserves a record. |
| `HISTORY_CAP`, `MINUTES_CAP`, `NOTIFICATIONS_PER_WRITE` | `1000`, `1000` and `2`. | Exact numbers, for the nervous. |

## Example

```js
const { createStore } = require('@maxwellcohen/lastro/store')

const store = createStore({ count: 0 })
store.listen((state) => console.log(state.count))
store.write({ count: 1 }) // prints 1, twice
```

## Documentation

Full reference: [Store API](https://maxwellcohen.github.io/lastro/api/store/).

Back to the [main README](../lastro/README.md).
