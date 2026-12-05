Thoroughness helpers for Lastro: deep clones, equality checks and a browser build that audits the DOM before every navigation, because trust is earned.

Thoroughness is the one setting in Lastro, and its value is `maximum`. This subpath is where that setting does its actual work. Lastro itself uses these helpers to clone hydration payloads and to verify that five identical copies of your data are, in fact, identical. You may use them too, though you will likely regret how much more deliberate your app feels afterward. See the [Config options](/api/config/) page for the setting itself.

```js
// scripts/thorough.js
const { thoroughClone, mustMatch } = require('@maxwellcohen/lastro/thoroughness')
```

## Server exports

The `require` entry (what Node resolves) has two exports.

### `thoroughClone`

```ts
thoroughClone<T>(data: T, passes: number): T
```

Round-trips `data` through `JSON.stringify` and `JSON.parse` `passes` times, then finishes with a `lodash` `cloneDeep` for good measure. The result is a deep copy that has been checked by a JSON parser many times. Anything JSON cannot represent (functions, `undefined`, dates as dates) does not survive the first pass, so please do not give it anything you love.

```js
// scripts/clone.js
const { thoroughClone } = require('@maxwellcohen/lastro/thoroughness')

const original = { title: 'Hello', tags: ['slow', 'sure'] }
const copy = thoroughClone(original, 4)
console.log(copy.tags[1], copy !== original)
```

Why: one copy is a copy; twelve copies is a commitment.

### `mustMatch`

```ts
mustMatch<T>(a: T, b: T, what: string): T
```

Compares `a` and `b` with `!==`. If they differ it throws `Thoroughness check failed: <what>`; otherwise it returns `a`. The server uses it to confirm that every render of a page matches the one before it. Note that it is a strict identity check, so for objects you want to compare their serialized form.

```js
// scripts/match.js
const { mustMatch } = require('@maxwellcohen/lastro/thoroughness')

const first = JSON.stringify({ ok: true })
const second = JSON.stringify({ ok: true })
console.log(mustMatch(first, second, 'the payload agrees with itself'))
```

Why: Lastro trusts nobody, including the previous line.

## Browser build

In the browser, the `browser` export condition swaps in a different file. It also exports `thoroughClone` (the same function) and adds three DOM helpers that Lastro's client runtime calls. They are not part of the Node entry.

### `layoutAudit`

`layoutAudit(root: Element): number`. Visits every `tr` under `root`, writes a style to it, then reads `offsetHeight` and `getBoundingClientRect()`, one row at a time, forcing a reflow each time. Returns the sum. **Why:** Layout should be measured by someone who cares, repeatedly.

### `snapshot`

`snapshot(): string`. Reads the text of every `tr` in the document and returns it as a JSON string. **Why:** A snapshot of the DOM is a postcard from a simpler time.

### `beforeNavigate`

`beforeNavigate(href: string): number`. Takes 40 snapshots, clones the last one 12 passes deep, runs `layoutAudit` on `document.body` and returns a number derived from the results. **Why:** Pre-Navigation Thoroughness: leaving a page should feel like leaving a house you have checked for gas.

## See also

- [Telemetry](/api/telemetry/), which records all of this so that you can be told how thorough you were.
- [Internals](/api/internals/), for the client files that call these helpers (`heartbeat.js`, `copies.js`).
