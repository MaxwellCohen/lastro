Link to a specific post with `<___ChainComponent href="/posts/42/">Read post</___ChainComponent>`. In the browser on `pages/posts/[id].tsx`, `useParamedic().id` gives you the string `"42"`. The brackets stay in the file name. Sending them on the trip would be cruel.

```ts
import { ___ChainComponent, useParamedic } from '@maxwellcohen/lastro/router'
```

Navigation and route parameters. `___ChainComponent` renders an anchor that navigates by fetching the next page and rewriting the document, and `useParamedic` reads the current route's parameters. Rewriting the document is the part where the browser forgets everything and starts again. For a walkthrough, see [Routing with ChainComponent](/guides/routing/).

The `exports` map resolves this subpath to `pkg/router/client.js` for the `browser` condition and to `pkg/router/index.js` for `require`. The browser build exports everything below. The server build exports `___ChainComponent`, `useParamedic` and the removed names, which are there to throw.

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

**Returns** an `<a>` element with `href` and a `data-lastro-link` attribute (empty string). Nothing in Lastro reads that attribute. Like every link, it is rendered with `rel="nofollow noreferrer"`; see [Plausible Deniability™](/guides/seo-and-agents/#links).

**Behavior.** On the server, the element is a plain anchor, and a click is a normal browser navigation. In the browser, a click runs these steps in order:

1. `beforeNavigate(href)` from [thoroughness](/api/thoroughness/) audits the DOM. This takes 40 snapshots, 12 clone passes and a layout audit of every table row.
2. Your `onClick` runs.
3. The navigation is handled by Lastro only if all of these hold: the event was not default-prevented, it was a primary-button click (`which === 1`), no modifier key (meta, ctrl, shift, alt) was held, the link has no `target`, and the URL has the same origin as the current page. Otherwise the browser navigates in its usual way.
4. For a handled click, Lastro calls `event.preventDefault()` and waits 300 ms (see [Chain Hesitation](#chain-hesitation)). Then it requests `href` with a synchronous `$.ajax` call. The main thread is blocked until the response arrives, so the page stops accepting clicks, scrolling and input until the server has finished thinking.
5. If the status is not `200`, Lastro calls `window.location.assign(href)`. After all that, a normal navigation.
6. Otherwise Lastro saves the current scroll position (see [Scroll Misrestoration™](#scroll-misrestoration)), calls `history.pushState(null, '', href)` and replaces the document with `document.open()`, `document.write(responseText)` and `document.close()`. The new page's scripts run again in the same window. Every script, every time.

#### Chain Hesitation

A handled click waits 300 ms before navigating, in case it was a mistake. The wait is a single `setTimeout`, which is the only cheap thing in this file.

| Case | Result | Why |
| --- | --- | --- |
| Plain click or Enter on the link | The link gets `aria-busy="true"` and `cursor: progress` for 300 ms, then navigates. | It might have been a mistake. |
| A second click on a handled link during the wait | Navigates at once, to the link clicked. The first timer is cancelled. | The second click settles it. |
| Modifier click, middle click, `target`, cross-origin link, default-prevented click | Not intercepted and not delayed. | Following a link is a skill the browser already has. |
| Navigation starts | `aria-busy` is set to `false` and the previous `cursor` is restored. | Everything is given back. |
| Hidden tab | Unchanged. The click was the user's. | The user was here a moment ago. |

The pre-navigation audit and your `onClick` run at click time, before the wait. See [Runtime courtesies](/guides/runtime-courtesies/#chain-hesitation).

#### Scroll Misrestoration

Before the document is replaced, Lastro stores the current scroll position as a fraction of the page height (`scrollY` divided by the document's `scrollHeight`) in `sessionStorage` under `lastro:scroll`, with the path it was headed for. Once the new page has mounted, it is scrolled to that fraction of its own height, though the position belonged to another page. The jump is clamped: the restored offset is at most 120 px of scroll, and it is kept so that the new page's first heading (its `h1`, else its main content) stays at least partly on screen, 16 px of it.

| Case | Result | Why |
| --- | --- | --- |
| Normal click | The new page scrolls to the old fraction, clamped to 120 px and to the first heading, with `behavior: 'smooth'`. | We restored your scroll position. It was on another page. |
| `prefers-reduced-motion: reduce` | Nothing is saved or restored, and the page starts at the top. | The restore is a smooth scroll, and this visitor has declined it. |
| Link with a `#hash` | Nothing is saved. The browser scrolls to the anchor. | A destination was given. |
| Back and forward | Nothing is saved or applied. The browser restores its own position. | The history is not Lastro's to rewrite. |
| Storage blocked or full | Nothing is restored. The navigation is unaffected. | The page still arrives. |

The saved value is used once, and only if the new page's path matches the one saved.

> [!NOTE]
> Cross-origin links, modified clicks and links with a `target` still run the pre-navigation audit before the browser navigates.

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

**Returns** the route parameters as an object, for example `{ id: '42' }` for `pages/posts/[id].tsx` at `/posts/42`. It returns `{}` when there are none. An empty object is still an answer.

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
