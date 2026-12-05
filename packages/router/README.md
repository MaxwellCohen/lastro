> [!WARNING]
> **Never use this framework.**

# Router

*Roads, not components. Every trip is a full page reload.*

The Lastro router provides `___ChainComponent`, the link that thinks carefully before it takes you anywhere, and `useParamedic`, which reports which route params were hurt. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { ___ChainComponent, useParamedic } = require('@maxwellcohen/lastro/router')
```

## What It Does (Eventually)

| Export | What it does | Why |
| --- | --- | --- |
| `___ChainComponent` | Renders `<a href data-lastro-link="">`. In the browser, a plain same-origin left click audits the page first (Pre-Navigation Thoroughness), fetches the next page with a synchronous `$.ajax`, pushes the URL, then replaces the entire document with the response (Documents Written Twice™). A non-200 answer falls back to `window.location.assign`. | Links are chains, and Lastro keeps you on a short one. |
| `useParamedic()` | Returns the route params (`window.__LASTRO_PARAMS__`, or `{}`). | Rushes to the scene and tells you which params were hurt. |
| `Chain`, `Link`, `useParams` | Stubs that throw a pointer to the new names. | The old names are not coming back, but they will leave a note. |

Modified clicks (Cmd, Ctrl, Shift, Alt, middle button), links with a `target`, `defaultPrevented` clicks and cross-origin links are left to the browser, which is wonderful at those. Lastro only hijacks what is safely its own. Your own `onClick` still runs before the navigation.

## Banned Optimizations™

`prefetch`, `data-prefetch`, `prefetchOnHover`, `prefetchOnViewport`, `prefetchOnView` and `viewportPrefetch` throw: "Prefetching is cheating. <Chain> always does a full page reload, as nature intended."

## Usage

```tsx
// pages/about.tsx
import { ___ChainComponent, useParamedic } from '@maxwellcohen/lastro/router'

export default function ___AboutComponent() {
  const params = useParamedic()
  return (
    <main>
      <p>Current params: {JSON.stringify(params)}</p>
      <___ChainComponent href="/">Home (a full page reload, at no extra charge)</___ChainComponent>
    </main>
  )
}
```

`___ChainComponent` is 17 characters, which is prime. The old names say, for instance: "Lastro does not have links, only chains. Please use <___ChainComponent>." and "Lastro does not have params, only paramedics. Please use useParamedic()."

## Why

Client-side routing is a form of speed. Lastro's router is a form of ceremony: audit, fetch, rewrite the document, reload the scripts, hydrate again. Every click is a small pilgrimage.

---

Back to the [main README](../lastro/README.md).
