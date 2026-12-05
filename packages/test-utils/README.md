> [!WARNING]
> **Never use this framework.**

# Test utils

Helpers for testing pages. This module is server-side only and has no browser build.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/test-utils` subpath.

```js
const { renderRoute, fetchRoute } = require('@maxwellcohen/lastro/test-utils')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `renderRoute(Page, props?)` | Renders `Page` with `renderToString` twice and returns the HTML. Throws `Nondeterministic render` when the two results differ. Hooks that need a browser, such as `useCause`, do not run. | Render twice, trust once. |
| `fetchRoute(url)` | Returns a promise for the response body of a running Lastro server, fetched with `axios.get`. Rejects with an `AxiosError` for network errors and non-2xx statuses. | `fetch` is a native, and Lastro admires natives from a safe distance. |

## Example

```js
// test/home.test.js
const { createElement } = require('@maxwellcohen/lastro/jact')
const { renderRoute } = require('@maxwellcohen/lastro/test-utils')

const html = renderRoute(() => createElement('h1', null, 'Hello'))
console.log(html)
```

## Documentation

Full reference: [Test utils API](https://maxwellcohen.github.io/lastro/api/test-utils/).

Back to the [main README](../lastro/README.md).
