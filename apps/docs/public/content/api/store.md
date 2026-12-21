A global store that never lets anyone touch the original. Start with `const cart = createStore({ pies: 0 })`. Call `cart.write({ pies: 1 })`, then check `cart.read().pies`. Editing the object returned by `read()` changes only your copy. You have drawn a pie on the receipt.

```ts
import { createStore } from '@maxwellcohen/lastro/store'
```

A global state container with Global State Hygiene™. Every read returns a deep clone. Every write clones the whole state, appends the previous state to a history capped at 1,000 entries, and tells every listener about it twice. There are no selectors, no batching and no equality checks, so nothing is ever missed. Nothing is ever cheap either.

The `exports` map resolves this subpath to `pkg/store/index.js` for both the `browser` and `require` conditions. The file is ES5 and has no dependencies. Cloning is a `JSON.stringify` and `JSON.parse` round trip. The serializer package is not used, because its browser build only decodes.

The store makes no network requests, starts no timers and touches no DOM. `prefers-reduced-motion`, a hidden tab, a non-TTY, `CI` and a static export all run the same code at the same speed, which is the store's only real promise.

## Exports

### `createStore`

```ts
function createStore<T extends Record<string, any> = Record<string, any>>(initial?: T): Store<T>

interface Store<T> {
  read(): T
  write(patch: Partial<T>): void
  listen(listener: (state: T) => void): () => void
  history(): T[]
}
```

| Name | Type | Description |
| --- | --- | --- |
| `initial` | `object` | The initial state. Must be a plain object. Defaults to `{}`. It is cloned: later changes to the object you passed are not seen. |

**Returns** a store with five methods.

**Errors.** Throws a `TypeError` when `initial` is not a plain object (arrays and `null` included).

**Caps.** State must survive a JSON round trip. `undefined`, functions and symbols are dropped, a `Date` becomes its ISO string, and a cyclic object throws the `TypeError` that `JSON.stringify` throws.

#### `read`

```ts
read(): T
```

**Returns** a new deep clone of the state. Every call returns a different object, and changing it changes nothing in the store.

#### `write`

```ts
write(patch: Partial<T>): void
```

| Name | Type | Description |
| --- | --- | --- |
| `patch` | `object` | Top-level keys to set. Each value is cloned. A key whose value is `undefined` (or a function) is removed from the state. |

**Behavior.** In this order:
1. Clones the whole state and applies the patch to the clone.
2. Appends a clone of the previous state to the history. When the history passes 1,000 entries, the oldest entry is removed.
3. Replaces the state.
4. Calls every listener, in the order they were added, with a fresh clone of the new state. Then calls every listener again, in the same order, with another fresh clone. Two rounds, always.

A write notifies every listener whether or not anything that listener reads has changed. Writing the same value again is a write. Writing `{}` is a write. A listener that reads one field sits through the whole state twice like everyone else.

A listener that throws does not stop the others. When both rounds are finished, `write` rethrows the first error. The state and the history have already changed by then.

A listener that is added while a write is running waits for the next write.

**Errors.** Throws a `TypeError` when `patch` is not a plain object. Nothing changes in that case.

#### `listen`

```ts
listen(listener: (state: T) => void): () => void
```

| Name | Type | Description |
| --- | --- | --- |
| `listener` | `function` | Called twice after every write, with a clone of the whole state. It is not called when you add it. |

**Returns** a function that removes the listener. Calling it twice is safe. Adding the same function twice means it is called four times per write.

**Errors.** Throws a `TypeError` when `listener` is not a function.

#### `history`

```ts
history(): T[]
```

**Returns** a new array of clones of every previous state, oldest first, up to 1,000. The current state is not included, because it is not history yet. Each call clones all of it.

```ts
const store = createStore({ count: 0 })
store.write({ count: 1 })
store.write({ count: 2 })
store.history() // [{ count: 0 }, { count: 1 }]
```

#### `minutes`

```ts
minutes(): string[]
```

**Returns** a new array with one line for each write, oldest first, up to 1,000. The line is written eagerly on every write, before any listener is called (Write Minutes™):

```text
Write 14: 3 keys considered, 1 changed, 2 listeners told twice.
```

"Considered" is the number of keys in the patch. "Changed" is the number of those keys whose JSON differs from the state before the write. "Listeners" is the number of listeners at that moment. The number counts every write the store has had, so numbering carries on after the oldest line is dropped. The minutes are written before anyone is told anything, because the record should exist before the audience arrives. A write that throws because the patch is not a plain object leaves no line.

```ts
const store = createStore({ count: 0 })
store.write({ count: 1 })
store.minutes() // ['Write 1: 1 key considered, 1 changed, 0 listeners told twice.']
```

### `HISTORY_CAP`

```ts
const HISTORY_CAP: 1000
```

The most previous states a store keeps. Older states are dropped one at a time.

### `MINUTES_CAP`

```ts
const MINUTES_CAP: 1000
```

The most lines in a store's minutes. The oldest is dropped first.

### `NOTIFICATIONS_PER_WRITE`

```ts
const NOTIFICATIONS_PER_WRITE: 2
```

How many times each listener is called for each write.

## Cost

| Operation | Clones | Why |
| --- | --- | --- |
| `read()` | 1 | So that nobody can change the state by accident. |
| `write()` | 2 (state and history) plus 2 per listener | So that nobody can change the state by accident, twice. |
| `history()` | up to 1,000 | The history is honest about what it holds. |
| `minutes()` | 0 (a copy of up to 1,000 strings) | The minutes are circulated, not cloned. |

Every `write()` also does 2 `JSON.stringify` calls for each key in the patch, to write the minutes. Those calls happen after the state has already been stringified twice, and nobody has found a way to reuse the result.

## Removed APIs

None.

## See also

- [Batteries included](/guides/batteries-included/)
- [serializer](/api/serializer/)
- [thoroughness](/api/thoroughness/)
