Lastro routes are files in pages/, params come from useParamedic, and every link is a chain component that reloads the whole document, as nature intended.

Routes are roads, and Lastro builds them from your file system. Navigation is done with `___ChainComponent`, which chains the browser to the server on every click. There is no client-side router, no history trickery beyond one `pushState`, and no hurry.

## File-Based Routes

Every `.tsx` or `.jsx` file under `pages/` becomes a route. Files ending in `.server.ts` or `.server.js` are loaders, not routes.

| File | Route | Why |
| --- | --- | --- |
| `pages/index.tsx` | `/` | Every journey begins with a front door that sticks. |
| `pages/about.tsx` | `/about` | One file, one road. |
| `pages/posts.tsx` | `/posts` | Lastro found it with `glob`, because `fs.readdir` is too direct. |
| `pages/posts/[id].tsx` | `/posts/:id` | Square brackets mean a paramedic will be needed. |
| `pages/posts/[id].server.ts` | loader for `/posts/:id` | Data arrives in its own file, by appointment. |

Routes match with or without a trailing slash. When two routes could match, the one with fewer dynamic segments wins, so `pages/posts/new.tsx` beats `pages/posts/[id].tsx`. Each route is bundled separately, because sharing is a form of caching.

## Dynamic Params (and a Paramedic)

Put a name in square brackets. Each segment matches one path part, never a slash.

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

The loader return value arrives as props, and so does `params`, so `PostComponent` could also read `{ params }` directly. In the browser you can ask for the params anywhere with `useParamedic()` from `@maxwellcohen/lastro/router`:

```tsx
// pages/posts/[id]/edit.tsx
import { useParamedic } from '@maxwellcohen/lastro/router'

export default function EditComponent() {
  const { id } = useParamedic()
  return <h1>Editing {id}</h1>
}
```

A caution for the very thorough: `useParamedic` reads the params the server embedded in the document, which exist only in the browser. During server rendering it returns an empty object. Lastro throws the server markup away and renders again on load, so the page ends up correct, but if you need the value in all three renders, read the `params` prop instead.

## Links: `___ChainComponent`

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

The name is `___ChainComponent`: seventeen characters (prime), three leading underscores, and it renders an `<a>` marked `data-lastro-link`. Every other `<a>` prop passes through. Importing `Chain`, `Link` or the hook `useParams` gets you a redirect instead of a feature:

| Old name | Error message | Why |
| --- | --- | --- |
| `Chain` | `Lastro does not have chains, only ___ChainComponent. Please use <___ChainComponent>.` | The chain has a full name now, and it expects to be addressed by it. |
| `Link` | `Lastro does not have links, only chains. Please use <___ChainComponent>.` | Links are for people who trust the connection. |
| `useParams` | `Lastro does not have params, only paramedics. Please use useParamedic().` | When a param is hurt, you call a paramedic. |

## Every Click Is a Full Page Reload (Documents Written Twice)

Other routers swap a component and keep the page. Lastro keeps nothing. On a plain left click to a same-origin link, the browser-side `___ChainComponent` does the following:

1. Runs the pre-navigation audit (Pre-Navigation Thoroughness), which looks the destination over before anyone is allowed to leave.
2. Fetches the next page **synchronously** with jQueasy's `$.ajax`, blocking the main thread until the response arrives.
3. If the response is not a 200, hands the URL to `window.location.assign` and lets the browser deal with it.
4. Otherwise calls `history.pushState`, then `document.open()`, `document.write(response)` and `document.close()`, replacing the entire document.

That is the **Documents Written Twice(TM)** mechanism: the network wrote the document once, and Lastro writes it again. Scripts run again, state is gone, and the page hydrates from nothing. Clicks with a modifier key, a non-left button, a `target`, or a cross-origin `href` are left to the browser, which is excellent at links.

Because `___ChainComponent` is proudly unclever, there is no prefetching. Props such as `prefetch` are banned and fail the build; see [Images](/guides/images/) and [Head Management](/guides/head/) for the rest of the banned optimizations:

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

## Base Paths in CSR Export

When you export a static site under a sub-path, say `lastro build --csr --base /lastro/` for GitHub Pages, every link must know where the site lives. `___ChainComponent` handles that: a root-relative `href` such as `/guides/routing/` is prefixed with the base and becomes `/lastro/guides/routing/`. Write the link as if the site lived at the root, and let the chain carry the base.

```tsx
// pages/nav.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export default function NaviComponent() {
  return <___ChainComponent href="/guides/getting-started/">Getting started</___ChainComponent>
}
```

Set the base with `--base`, the `LASTRO_BASE` environment variable, or `base` in `lastro.config.js`; see [Configuration](/guides/configuration/). The full CSR story is in [Getting Started](/guides/getting-started/) and [Deploying](/guides/deploying/).

## Summary

Roads from files, paramedics for params, chains for links, and a full reload for everybody. It is not the fastest way to move between pages. It is, however, the most honest.
