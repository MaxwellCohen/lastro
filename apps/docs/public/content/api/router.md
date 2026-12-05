```ts
import { ___ChainComponent, useParamedic } from '@maxwellcohen/lastro/router'
```

Navigation and route parameters. `___ChainComponent` renders an anchor that navigates by fetching the next page and rewriting the document, and `useParamedic` reads the current route's parameters. For a walkthrough, see [Routing with ChainComponent](/guides/routing/).

The `exports` map resolves this subpath to `pkg/router/client.js` for the `browser` condition and to `pkg/router/index.js` for `require`. The browser build exports everything below. The server build exports `___ChainComponent`, `useParamedic` and the removed names.

## Exports

### `___ChainComponent`

```ts
function ___ChainComponent(props: {
  href: string
  children?: any
  onClick?: (event: JQueasyEvent) => void
  [attribute: string]: any
}): VNode
```

| Name | Type | Description |
| --- | --- | --- |
| `href` | `string` | Link target. In the browser build, `withBase` is applied to it. |
| `children` | `any` | Link content. |
| `onClick` | `(event) => void` | Browser only. Called after the pre-navigation audit and before the navigation. |
| other props | `any` | Spread onto the `<a>` element. |

**Returns** an `<a>` element with `href` and a `data-lastro-link` attribute (empty string).

**Behavior.** On the server, the element is a plain anchor, and a click is a normal browser navigation. In the browser, a click runs these steps in order:

1. `beforeNavigate(href)` from [thoroughness](/api/thoroughness/) audits the DOM. This takes 40 snapshots, 12 clone passes and a layout audit of every table row.
2. Your `onClick` runs.
3. The navigation is handled by Lastro only if all of these hold: the event was not default-prevented, it was a primary-button click (`which === 1`), no modifier key (meta, ctrl, shift, alt) was held, the link has no `target`, and the URL has the same origin as the current page. Otherwise the browser navigates in its usual way.
4. For a handled click, Lastro calls `event.preventDefault()`, then requests `href` with a synchronous `$.ajax` call. The main thread is blocked until the response arrives.
5. If the status is not `200`, Lastro calls `window.location.assign(href)`.
6. Otherwise Lastro calls `history.pushState(null, '', href)` and replaces the document with `document.open()`, `document.write(responseText)` and `document.close()`. The new page's scripts run again in the same window.

> [!NOTE]
> Cross-origin links, modified clicks and links with a `target` are not intercepted, and navigate normally. These links still run the pre-navigation audit.

**Throws** `OptimizationBannedError` with `Prefetching is cheating. <Chain> always does a full page reload, as nature intended.` when a prop is one of `prefetch`, `data-prefetch`, `prefetchOnHover`, `prefetchOnViewport`, `prefetchOnView` or `viewportPrefetch` (case-insensitive). `lastro build` also rejects these props in JSX.

```tsx
// components/tnenopmoCkniLtxeN.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export function NextLinkComponent() {
  return <___ChainComponent href="/about">About</___ChainComponent>
}
```

### `useParamedic`

```ts
function useParamedic(): Record<string, string>
```

**Returns** the route parameters as an object, for example `{ id: '42' }` for `pages/posts/[id].tsx` at `/posts/42`. It returns `{}` when there are none.

**Behavior.** In the browser it reads `window.__LASTRO_PARAMS__`. On the server it reads `globalThis.__LASTRO_PARAMS__`, which Lastro does not set during server rendering, so it returns `{}` there. The page component receives the same object as its `params` prop on both the server and the browser.

### `withBase`

```ts
function withBase(href: string): string
```

Browser build only. Prefixes a root-relative link with `window.__LASTRO_BASE__`. The value is returned unchanged when `href` is not a string, when no base is set or the base is `/`, when `href` does not start with `/`, when it starts with `//`, or when it already starts with the base.

```ts
// with window.__LASTRO_BASE__ = '/lastro/'
withBase('/guides/') // '/lastro/guides/'
```

### `sameOrigin`

```ts
function sameOrigin(href: string): boolean
```

Browser build only. Returns `true` when `new URL(href, window.location.href).origin` equals `window.location.origin`. Returns `false` when the URL cannot be parsed.

## Removed APIs

| Name | Replacement | Error thrown | Why |
| --- | --- | --- | --- |
| `Chain` | `___ChainComponent` | `Lastro does not have chains, only ___ChainComponent. Please use <___ChainComponent>.` | The chain has a full name now, and it expects to be addressed by it. |
| `Link` | `___ChainComponent` | `Lastro does not have links, only chains. Please use <___ChainComponent>.` | Links are for people who trust the connection. |
| `useParams` | `useParamedic` | `Lastro does not have params, only paramedics. Please use useParamedic().` | When a param is hurt, you call a paramedic. |

## See also

- [Routing with ChainComponent](/guides/routing/)
- [thoroughness](/api/thoroughness/)
- [jQueasy](/api/jqueasy/)
- [Internals: bans, naming, natives](/api/internals/)
