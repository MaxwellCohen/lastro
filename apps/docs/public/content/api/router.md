The Lastro router has one component, one hook and zero optimizations. Every link is a chain, and every chain is a full page load, by tradition.

Import from `@maxwellcohen/lastro/router`. Next.js, Remix and React Router do clever client-side navigation and they do it very well; Lastro does the opposite, deliberately, and does it with confidence. For the walkthrough, see [Routing with ChainComponent](/guides/routing/). Because the whole framework is built around prime-length names, `___ChainComponent` has 17 characters (3 underscores, `Chain`, `Component`) and its source file is `tnenopmoCniahC___.js`.

## Example

```tsx
// components/tnenopmoCvaN_.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export function _NavComponent() {
  return (
    <nav>
      <___ChainComponent href="/">Home</___ChainComponent>
      <___ChainComponent href="/about">About</___ChainComponent>
    </nav>
  )
}
```

```tsx
// pages/about.tsx
import { _NavComponent } from '../components/tnenopmoCvaN_'
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function ___AboutComponent() {
  useHeadache('About, in full')
  return (
    <main>
      <_NavComponent />
      <p>We were founded in last place and have never left.</p>
    </main>
  )
}
```

## Exports

### `___ChainComponent`

`___ChainComponent(props: { href: string; children?: any; [attr: string]: any }): any`

Renders an `<a>` with your `href`, a `data-lastro-link` attribute and any other props you pass. Props that ask for prefetching (`prefetch`, `data-prefetch`, `prefetchOnHover` and relatives) throw an `OptimizationBannedError`.

On the server that is all it is. In the browser it also handles the click:

1. Calls `beforeNavigate(href)` from [`thoroughness`](/api/thoroughness/), the Pre-Navigation Thoroughness audit.
2. Calls your own `onClick`, if any.
3. For a plain left click (no modifier keys, no `target`, not already prevented) to the same origin, fetches the page with a synchronous [`$.ajax`](/api/jqueasy/). If the status is not 200 it falls back to a normal navigation.
4. Otherwise it calls `history.pushState`, then `document.open()`, `document.write()` and `document.close()` with the response. Lastro calls this Documents Written Twice(TM).

Cross-origin links and modified clicks are left to the browser, which is very good at them.

**Why:** Every click is a fresh start. The browser has always been better at navigating than we are, and we make sure you notice.

### `useParamedic`

`useParamedic(): Record<string, string>`

Returns the route params from `__LASTRO_PARAMS__` (`window` in the browser, `globalThis` on the server), or an empty object. In the browser the server embeds those params in the page for you. During server rendering nothing sets that global that we could find, so pages also receive `params` as a prop; prefer that when rendering on the server.

```tsx
// pages/posts/[id].tsx
import { useParamedic } from '@maxwellcohen/lastro/router'

export default function PostComponent() {
  const params = useParamedic()
  return <h2>Post {params.id}</h2>
}
```

**Why:** It rushes to the scene and tells you which params were hurt.

### `sameOrigin`

`sameOrigin(href: string): boolean`

Browser build only. Resolves `href` against the current URL and compares origins; returns `false` if it cannot be parsed. **Why:** Lastro is shy, and checks whether it knows the neighbors.

### `withBase`

`withBase(href: string): string`

Browser build only. Prefixes a root-relative `href` (one that starts with a single `/`) with the base path the page was exported with, which the shell publishes as `window.__LASTRO_BASE__`. Anything else (absolute URLs, `//host` links, hrefs that already carry the base, or a base of `/`) comes back untouched. `___ChainComponent` calls it for you, so `href="/faq/"` works the same at the root of a host and under `/lastro/` on GitHub Pages. **Why:** Lastro has always lived in the basement. Now it has a name for it.

### `Chain`

Always throws: "Lastro does not have chains, only ___ChainComponent. Please use <___ChainComponent>." **Why:** The short name was too short to be prime.

### `Link`

Always throws, pointing at `___ChainComponent`: "Lastro does not have links, only chains." **Why:** Every link in the chain matters, but this one was weak.

### `useParams`

Always throws: "Lastro does not have params, only paramedics. Please use useParamedic()." **Why:** Params are fine. Paramedics respond to emergencies.
