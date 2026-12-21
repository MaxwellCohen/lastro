Five helpers for testing pages, most of which wait. Use `renderRoute(Page, props)` to check the HTML a component produces. Use `await fetchRoute(url)` against a running server to check the response at a real URL. The second test also exercises your ability to sit quietly.

```ts
import { renderRoute, fetchRoute, waitPatiently, expectEventually, renderTwice } from '@maxwellcohen/lastro/test-utils'
```

Helpers for testing pages. This module is server-side only and has no browser build, which is not a limitation anyone plans to fix. For a walkthrough, see [Testing](/guides/testing/).

## Exports

### `renderRoute`

```ts
function renderRoute(Page: Function, props?: object): string
```

| Name | Type | Description |
| --- | --- | --- |
| `Page` | `Function` | A page or component function. |
| `props` | `object` | Props passed to `Page`. |

**Returns** the HTML string.

**Behavior.** Calls Jact's `renderToString(createElement(Page, props))` twice and compares the strings. Hooks that need a browser, such as `useCause`, do not run, and nothing tells you which ones they were.

**Throws** `Nondeterministic render` when the two renders differ. Also throws anything that `renderToString` throws, including the S-word error.

```js
// test/home.test.js
const { createElement } = require('@maxwellcohen/lastro/jact')
const { renderRoute } = require('@maxwellcohen/lastro/test-utils')

const html = renderRoute(() => createElement('h1', null, 'Hello'))
console.log(html)
```

### `fetchRoute`

```ts
function fetchRoute(url: string): Promise<string>
```

| Name | Type | Description |
| --- | --- | --- |
| `url` | `string` | URL of a running Lastro server. |

**Returns** a promise for the response body as text.

**Behavior.** Uses `axios.get` instead of `fetch`, with `responseType: 'text'` and no response transform. The built-in `fetch` was ruled out for being native. It follows redirects, so the three `301` redirects of [Redirect Hospitality™](/guides/performance/#redirects) are followed and the body is the page. A client that does not follow redirects should request the URL with `?lastro-hop=3`.

**Throws** (rejects with) an `AxiosError` for network errors and for non-2xx statuses.

### `waitPatiently`

```ts
function waitPatiently(ms?: number): Promise<number>
```

| Name | Type | Description |
| --- | --- | --- |
| `ms` | `number` | Milliseconds to wait. Missing, negative and non-numeric values count as 0. |

**Returns** a promise for the number of milliseconds actually waited.

**Behavior.** Waits `Math.max(ms, 250)` milliseconds, then logs `[lastro:test-utils] waited <n> ms (asked for <ms> ms, minimum 250 ms)` and resolves. Cost: at least 250 ms per call, with no maximum and no apology. See [Patience Training™](/guides/tooling-discipline/#patience-training).

### `expectEventually`

```ts
function expectEventually(fn: () => unknown, options?: { tries?: number }): Promise<void>
```

| Name | Type | Description |
| --- | --- | --- |
| `fn` | `Function` | An assertion. It may be async. It passes when it returns or resolves, and fails when it throws or rejects. |
| `options.tries` | `number` | The most calls to make. Default 100, capped at 100. |

**Returns** a promise that resolves after `fn` has passed 3 calls in a row.

**Behavior.** Calls `fn` up to `tries` times, 10 ms apart. A failure sets the count of consecutive passes back to 0. Cost: up to about 1 second when `fn` never passes, and at least 20 ms when it always does. An assertion that passes once has not yet earned anyone's trust.

**Throws** (rejects with) the last error that `fn` threw. When `fn` never failed but `tries` is below 3, it rejects with `Passed <n> times in a row after <tries> tries. 3 are required.`

```js
const { expectEventually } = require('@maxwellcohen/lastro/test-utils')

let ready = 0
expectEventually(() => {
  ready++
  if (ready < 5) throw new Error('not ready')
})
```

### `renderTwice`

```ts
function renderTwice(Page: Function, props?: object): string
```

| Name | Type | Description |
| --- | --- | --- |
| `Page` | `Function` | A page or component function. |
| `props` | `object` | Props passed to `Page`. |

**Returns** the second HTML string.

**Behavior.** Calls [`renderRoute`](#renderroute) twice, so `Page` is rendered 4 times, and compares the two results. Two of those renders are complimentary.

**Throws** `Nondeterministic render, twice` when the two strings differ, and whatever `renderRoute` throws.

## Removed APIs

None.

## See also

- [Testing](/guides/testing/)
- [Jact](/api/jact/)
- [CLI Commands](/api/cli/)
