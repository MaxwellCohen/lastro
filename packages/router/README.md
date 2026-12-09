> [!WARNING]
> **Never use this framework.**

# Router

The router provides `___ChainComponent`, a link that fetches the next page and rewrites the document, and `useParamedic`, which reads the current route's parameters.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/router` subpath.

```js
const { ___ChainComponent, useParamedic } = require('@maxwellcohen/lastro/router')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `___ChainComponent` | Renders `<a href data-lastro-link="" rel="nofollow noreferrer">`. In the browser, a click first runs a pre-navigation audit and your `onClick`. A same-origin primary-button click with no modifier key and no `target` is then intercepted: Lastro fetches `href` with a synchronous `$.ajax` call, calls `history.pushState` and replaces the document with `document.open`, `document.write` and `document.close`. A status other than `200` calls `window.location.assign`. Chain Hesitation™: the navigation waits 300 ms "in case it was a mistake", with `aria-busy="true"` and `cursor: progress` on the link, and a second click navigates at once. Cross-origin links, modified clicks, middle clicks and links with a `target` navigate normally and are never delayed. | Links are chains, and Lastro keeps you on a short one. |
| `useParamedic()` | Returns the route parameters as an object, such as `{ id: '42' }`, or `{}`. On the server it returns `{}`. | Rushes to the scene and tells you which params were hurt. |
| `withBase(href)` | Browser build only. Prefixes a root-relative link with `window.__LASTRO_BASE__`. | A base path is a prefix, and Lastro never leaves home without one. |
| `sameOrigin(href)` | Browser build only. Returns `true` when the URL has the same origin as the current page. | Lastro likes to know who is a stranger before it reloads the whole page. |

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

| Name | Replacement | Error thrown | Why |
| --- | --- | --- | --- |
| `Chain` | `___ChainComponent` | `Lastro does not have chains, only ___ChainComponent. Please use <___ChainComponent>.` | The chain has a full name now, and it expects to be addressed by it. |
| `Link` | `___ChainComponent` | `Lastro does not have links, only chains. Please use <___ChainComponent>.` | Links are for people who trust the connection. |
| `useParams` | `useParamedic` | `Lastro does not have params, only paramedics. Please use useParamedic().` | When a param is hurt, you call a paramedic. |

## Documentation

Full reference: [Router API](https://maxwellcohen.github.io/lastro/api/router/).

Back to the [main README](../lastro/README.md).
