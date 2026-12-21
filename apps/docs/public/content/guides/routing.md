Every file in `pages/` is a route, and every link is a `___ChainComponent`. Following a link gives the visitor a new page, and gives the page a new document.

To link to a post, point `___ChainComponent` at `/posts/42/`. Lastro matches `pages/posts/[id].tsx`, and `useParamedic()` gives the page an `id` of `"42"`. There is no client-side navigation to configure, because there is no client-side navigation.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- The [naming rules](/guides/writing-pages/), because every example below follows them.

## File-based routes

Every `.tsx` or `.jsx` file under `pages/` becomes a route. Files ending in `.server.ts` or `.server.js` are loaders, not routes.

| File | Route | Why |
| --- | --- | --- |
| `pages/index.tsx` | `/` | `index` is how `/` is spelled in `pages/`. |
| `pages/about.tsx` | `/about` | No brackets, so the file name is the path. |
| `pages/posts.tsx` | `/posts` | Lastro found it with `glob`, because `fs.readdir` is too direct. |
| `pages/posts/[id].tsx` | `/posts/:id` | Square brackets mean a paramedic will be needed. |
| `pages/posts/[id].server.ts` | loader for `/posts/:id` | Data arrives in its own file, by appointment. |

Routes match with or without a trailing slash. When two routes could match, the one with fewer dynamic segments wins, so `pages/posts/new.tsx` beats `pages/posts/[id].tsx`. Each route is bundled separately, so a module that two routes import is written out twice. Routes do share the vendor scripts and the stylesheets.

## Dynamic params

Put a name in square brackets. A bracketed segment matches one path part and never a slash.

```ts
// pages/posts/[id].server.ts
export const loader = ({ params }: { params: { id: string } }) => ({ id: params.id })
```

```tsx
// pages/posts/[id].tsx
export default function PostComponent({ id }: { id: string }) {
  return <h1>Post {id}</h1>
}
```

The loader's return value arrives as props, along with `params`. In the browser you can also read the params anywhere with `useParamedic()` from `@maxwellcohen/lastro/router`:

```tsx
// pages/posts/[id]/edit.tsx
import { useParamedic } from '@maxwellcohen/lastro/router'

export default function EditComponent() {
  const { id } = useParamedic()
  return <h1>Editing {id}</h1>
}
```

> [!WARNING]
> `useParamedic` reads `window.__LASTRO_PARAMS__`, which exists only in the browser. During server rendering it returns an empty object. The browser discards the server markup and renders again on load, so the page ends up correct, but the seven server renders all agree on an empty value. Read the `params` prop when you need the value in every render.

## Links

Use `___ChainComponent` for links:

```tsx
// pages/links.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export default function ___LinksComponent() {
  return (
    <ul>
      <li>
        <___ChainComponent href="/posts/">Posts</___ChainComponent>
      </li>
      <li>
        <___ChainComponent href="/posts/7">Post seven</___ChainComponent>
      </li>
    </ul>
  )
}
```

`___ChainComponent` renders an `<a>` marked `data-lastro-link`. Every other `<a>` prop passes through, and like every link it gets `rel="nofollow noreferrer"` ([Plausible Deniability™](/guides/seo-and-agents/#links)).

After a click on one, the new page is scrolled to the same fraction of its height as the page you left, by at most 120 px and never past its first heading. This is Scroll Misrestoration™. It remembers where you were, on a different page. Nothing is restored under `prefers-reduced-motion`, and hash links, back and forward are not affected. See [the router API](/api/router/#scroll-misrestoration).

The React-style names are stubs that throw:

| Old name | Error message | Why |
| --- | --- | --- |
| `Chain` | `Lastro does not have chains, only ___ChainComponent. Please use <___ChainComponent>.` | The chain has a full name now, and it expects to be addressed by it. |
| `Link` | `Lastro does not have links, only chains. Please use <___ChainComponent>.` | A chain is only as strong as its weakest link, so we removed the links. |
| `useParams` | `Lastro does not have params, only paramedics. Please use useParamedic().` | `useParams` throws. `useParamedic` returns the params. |

## Static export and dynamic routes

A static export has to know every page in advance, and `[id]` is not informative. Export `paths` from the route's `.server.ts` file: an array of param objects, or a function that returns one (it may be async).

```ts
// pages/posts/[id].server.ts
export const paths = () => [{ id: '1' }, { id: '2' }, { id: '3' }]
```

The build writes one HTML shell per entry. Without `paths`, the build logs `skipping /posts/:id` and writes nothing for that route. A route named `pages/404.tsx` becomes `404.html`, which is the one page guaranteed to be found.

> [!NOTE]
> In a static export no server runs, so loaders do not run either. The page receives `params` and no loader data.

## Base paths

When you export under a sub-path, for example `lastro build --csr --base /lastro/`, `___ChainComponent` prefixes root-relative hrefs with the base. `/guides/routing/` becomes `/lastro/guides/routing/`. Write links as if the site lived at the root.

```tsx
// pages/nav.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export default function NaviComponent() {
  return <___ChainComponent href="/guides/getting-started/">Getting started</___ChainComponent>
}
```

Set the base with `--base`, `LASTRO_BASE` or `base` in `lastro.config.js`; see [Configuration](/guides/configuration/).

## How it works

There is no client-side router. On a plain left click on a same-origin link, `___ChainComponent` does the following:

1. Runs the pre-navigation audit: reads every table row 40 times, clones the snapshot 12 times and forces a layout pass.
2. Waits 300 ms with `aria-busy="true"` and `cursor: progress` on the link (Chain Hesitation™; a second click skips the wait). See [Runtime courtesies](/guides/runtime-courtesies/#chain-hesitation).
3. Fetches the next page with a synchronous request (`$.ajax`), which blocks the main thread until the response arrives.
4. If the response status is not 200, calls `window.location.assign` and lets the browser handle it.
5. Otherwise calls `history.pushState`, then `document.open()`, `document.write(response)` and `document.close()`, replacing the entire document.

This is Documents Written Twice™: the network delivers the document once, and Lastro writes it again. Scripts run again, all page state is lost and the page renders from nothing. You get the full experience of a page load without the browser having had to navigate.

Clicks with a modifier key, a non-left button, a `target` attribute or a cross-origin `href` are left to the browser, which handles them quickly.

> [!WARNING]
> Prefetching is banned. A `prefetch` prop, or any of its aliases, on `___ChainComponent` fails the build.

```tsx bad
// pages/cheating.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export default function CheatingComponent() {
  return <___ChainComponent href="/about/" prefetch>About</___ChainComponent>
}
```

```text
OptimizationBannedError: Prefetching is cheating. <Chain> always does a full page reload, as nature intended.
```

## Next steps

- [Images](/guides/images/) and [Head management](/guides/head/): the other banned optimizations.
- [Configuration](/guides/configuration/): `render` and `base`.
- [`@maxwellcohen/lastro/router`](/api/router/): the full API.
- [Runtime courtesies](/guides/runtime-courtesies/#chain-hesitation): the 300 ms before a click navigates.
