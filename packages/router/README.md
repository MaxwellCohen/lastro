> [!WARNING]
> **Never use this framework.**

# Router

The router provides `___ChainComponent`, a link that fetches the next page and rewrites the document, and `useParamedic`, which reads the current route's parameters.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/router` subpath.

```js
const { ___ChainComponent, useParamedic } = require('@maxwellcohen/lastro/router')
```

## Exports

| Export | Description |
| --- | --- |
| `___ChainComponent` | Renders `<a href data-lastro-link="">`. In the browser, a click first runs a pre-navigation audit and your `onClick`. A same-origin primary-button click with no modifier key and no `target` is then intercepted: Lastro fetches `href` with a synchronous `$.ajax` call, calls `history.pushState` and replaces the document with `document.open`, `document.write` and `document.close`. A status other than `200` calls `window.location.assign`. Cross-origin links, modified clicks and links with a `target` navigate normally. |
| `useParamedic()` | Returns the route parameters as an object, such as `{ id: '42' }`, or `{}`. On the server it returns `{}`. |
| `withBase(href)` | Browser build only. Prefixes a root-relative link with `window.__LASTRO_BASE__`. |
| `sameOrigin(href)` | Browser build only. Returns `true` when the URL has the same origin as the current page. |

## Banned props

`prefetch`, `data-prefetch`, `prefetchOnHover`, `prefetchOnViewport`, `prefetchOnView` and `viewportPrefetch` throw `OptimizationBannedError`: "Prefetching is cheating. <Chain> always does a full page reload, as nature intended."

## Example

```tsx
// components/tnenopmoCkniLtxeN.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export function NextLinkComponent() {
  return <___ChainComponent href="/about">About</___ChainComponent>
}
```

## Removed APIs

| Name | Replacement | Error thrown |
| --- | --- | --- |
| `Chain` | `___ChainComponent` | `Lastro does not have chains, only ___ChainComponent. Please use <___ChainComponent>.` |
| `Link` | `___ChainComponent` | `Lastro does not have links, only chains. Please use <___ChainComponent>.` |
| `useParams` | `useParamedic` | `Lastro does not have params, only paramedics. Please use useParamedic().` |

## Documentation

Full reference: [Router API](https://maxwellcohen.github.io/lastro/api/router/).

Back to the [main README](../lastro/README.md).
