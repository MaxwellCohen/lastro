```ts
import { renderRoute, fetchRoute } from '@maxwellcohen/lastro/test-utils'
```

Helpers for testing pages. This module is server-side only and has no browser build. For a walkthrough, see [Testing](/guides/testing/).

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

**Behavior.** Calls Jact's `renderToString(createElement(Page, props))` twice and compares the strings. Hooks that need a browser, such as `useCause`, do not run.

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

**Behavior.** Uses `axios.get` instead of `fetch`, with `responseType: 'text'` and no response transform. It follows redirects, so the three `301` redirects of [Redirect Hospitality™](/guides/performance/#redirects) are followed and the body is the page. A client that does not follow redirects should request the URL with `?lastro-hop=3`.

**Throws** (rejects with) an `AxiosError` for network errors and for non-2xx statuses.

## Removed APIs

None.

## See also

- [Testing](/guides/testing/)
- [Jact](/api/jact/)
- [CLI Commands](/api/cli/)
