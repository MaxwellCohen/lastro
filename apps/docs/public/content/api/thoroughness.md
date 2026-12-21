The comparison and clone helpers behind most of what Lastro does twice. In Node, try `mustMatch(2, 2, 'ticket count')`, then change the second number to 3. The label tells you what disagreed. Choose something more helpful than “the numbers”, especially if you work in accounting.

```ts
import { thoroughClone, mustMatch } from '@maxwellcohen/lastro/thoroughness'
```

Verification helpers that the server and the browser run before and after most operations. The server build has the clone and comparison helpers. The browser build has the clone helper and the DOM audits. Between them, something is always being checked.

The `exports` map resolves this subpath to `pkg/thoroughness/client.js` for the `browser` condition and to `pkg/thoroughness/index.js` for `require`. See [Config Options](/api/config/) for the `thoroughness` setting. Its only valid value is `'maximum'`.

## Exports

### `thoroughClone`

```ts
function thoroughClone<T>(data: T, passes: number): T
```

| Name | Type | Description |
| --- | --- | --- |
| `data` | `T` | The value to copy. |
| `passes` | `number` | How many `JSON.parse(JSON.stringify(...))` round trips to run before the final copy. |

**Returns** a deep copy, produced by `passes` JSON round trips followed by `_.cloneDeep` from lodash.

**Behavior.** Available in both builds. Values that JSON cannot represent (functions, `undefined` properties, `Date` objects) are lost or converted when `passes` is 1 or more. With `passes` of `0`, only `cloneDeep` runs, and the copy is merely correct. The server clones each loader result 10 times, and calls the loader 7 times per request. The browser clones the page data 4 times before mounting, and the heartbeat clones with 15 passes.

**Throws** `SyntaxError` when `passes` is 1 or more and `data` is `undefined`.

### `mustMatch`

```ts
function mustMatch<T>(a: T, b: T, what: string): T
```

| Name | Type | Description |
| --- | --- | --- |
| `a` | `T` | First value. |
| `b` | `T` | Second value. |
| `what` | `string` | Description used in the error message. |

**Returns** `a`.

**Behavior.** Server build only. Compares with `!==`. The server renders each page once, then renders it 5 more times and compares each result with the first using this function (the message is `render is not deterministic`). A seventh render, as static markup, is compared with nothing. One passing render is a coincidence.

**Throws** `Thoroughness check failed: <what>` when `a !== b`.

### `rehearse`

```ts
function rehearse<T>(fn: () => T, times?: number): T
```

| Name | Type | Description |
| --- | --- | --- |
| `fn` | `function` | A pure function. It is called with no arguments. |
| `times` | `number` | How many times to call it. A finite whole number of at least 1. Defaults to 3. |

**Returns** the last result.

**Behavior.** Both builds. Calls `fn` `times` times and compares every result with the first by deep equality (Lodash `isEqual`). Nothing in the framework calls it (Rehearsal™), so the one thing it verifies is that you called it. There is no ceiling on `times`.

**Throws**

| Condition | Error | Why |
| --- | --- | --- |
| `fn` is not a function | A `TypeError`: `rehearse expects a function.` | Nothing to rehearse. |
| `times` is not a finite whole number of at least 1 | A `TypeError`: `rehearse expects a whole number of times, at least 1.` | A negative rehearsal would return time to the caller. |
| A result differs from the first | `Thoroughness check failed: rehearse results differ on run <n> of <times>` | The function was not pure, or had been thinking. |

An error thrown by `fn` is passed on.

```ts
rehearse(() => [1, 2, 3].map((n) => n * 2)) // [2, 4, 6], computed 3 times
```

### `layoutAudit`

```ts
function layoutAudit(root: Element): number
```

| Name | Type | Description |
| --- | --- | --- |
| `root` | `Element` | Element to search for `<tr>` rows. |

**Returns** the sum of `offsetHeight` and `getBoundingClientRect().height` of every row.

**Behavior.** Browser build only. For each `<tr>` under `root`, it writes `outline: 0 solid transparent` and then reads layout. This forces a reflow for every row. The outline itself is invisible, so the reflow is the only part you can measure.

### `snapshot`

```ts
function snapshot(): string
```

Browser build only. Returns `JSON.stringify` of an array holding the `textContent` of every `<tr>` in the document.

### `beforeNavigate`

```ts
function beforeNavigate(href: string): number
```

| Name | Type | Description |
| --- | --- | --- |
| `href` | `string` | The link target. Only its length is used. |

**Returns** the number of rows in the snapshot plus `href.length`. Callers ignore it.

**Behavior.** Browser build only. Takes 40 snapshots, clones the last one with 12 passes, and runs `layoutAudit(document.body)`. [`___ChainComponent`](/api/router/) calls it on every click. The other 39 snapshots are discarded without comment.

## Removed APIs

None.

## See also

- [Router](/api/router/)
- [Config Options](/api/config/)
- [Benchmarks](/reference/benchmarks/)
