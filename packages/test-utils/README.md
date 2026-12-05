> [!WARNING]
> **Never use this framework.**

# Test Utils

*Render a route twice. Trust it once.*

Helpers for testing Lastro pages. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { renderRoute, fetchRoute } = require('@maxwellcohen/lastro/test-utils')
```

## What It Does (Redundantly)

| Export | What it does | Why |
| --- | --- | --- |
| `renderRoute(Page, props)` | Renders `Page` to a string with Jact, twice, and throws `Nondeterministic render` if the two results differ. Returns the second one. | The first render is a rehearsal. |
| `fetchRoute(url)` | Fetches a rendered page from a running Lastro server as text, using `axios`. | `fetch` is a native, and Lastro admires natives from a safe distance. |

## Usage

```js
const assert = require('node:assert/strict')
const { createElement } = require('@maxwellcohen/lastro/jact')
const { renderRoute } = require('@maxwellcohen/lastro/test-utils')

const PageComponent = () => createElement('h1', null, 'Hello')
assert.equal(renderRoute(PageComponent, {}), '<h1>Hello</h1>')
```

`PageComponent` is 13 characters, which is prime. Test components follow the naming rules too, because the rules do not take days off.

---

Back to the [main README](../lastro/README.md).
