Head management for people who would rather you had a headache. Set a title, get a well-formed head and know that nothing in it will help performance.

Import from `@maxwellcohen/lastro/head`. Head managers in other frameworks handle metadata, preloads and streaming with great skill; ours handles the title, and the rest is a stern talk. For the walkthrough, see [Head Management](/guides/head/).

## Example

```tsx
// pages/index.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function ___IndexComponent() {
  useHeadache('Home, eventually')
  return <h1>Welcome</h1>
}
```

Pass an options object and it is checked against the banned optimizations (preload, prefetch, preconnect, `dns-prefetch`, modulepreload, Speculation Rules, module scripts, `async` or `defer`, and `font-display` of `swap`, `optional` or `fallback`). Any of them throws an `OptimizationBannedError`:

```tsx bad
// pages/oops.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function ___OopsComponent() {
  useHeadache({ title: 'Oops', links: [{ rel: 'preload', href: '/big.css' }] })
  return <p>Preloading is cheating.</p>
}
```

## Exports

### `useHeadache`

`useHeadache(titleOrOptions: string | { title?: string; description?: string; links?: any[]; scripts?: any[]; fonts?: any[]; speculationRules?: any }): void`

Sets the page title. On the server it remembers the title so the framework can render it into the head; in the browser it updates `<title>` through jQueasy. Only `title` and `description` are applied (the description becomes a `<meta name="description">` tag, created on demand); the other options exist so that the ban list has something to inspect.

**Why:** It gives everyone a headache, but a well-titled one.

### `renderHead`

`renderHead(options: { title: string; description?: string; styles: string[]; scripts: string[]; version: string }): string`

Server only. Builds the head markup: charset, viewport, an escaped `<title>`, each stylesheet as a `<link>` and each script as a plain, render-blocking `<script>`. Every URL gets `?v=<version>`, so each deploy defeats the cache nicely.

```js
// scripts/head-demo.js
const { renderHead } = require('@maxwellcohen/lastro/head')

console.log(renderHead({ title: 'Demo', styles: ['/a.css'], scripts: ['/a.js'], version: '1' }))
```

**Why:** A head of state, stateless and slightly dramatic.

### `takeHeadache`

`takeHeadache(): string | null`

Server only. Returns the title set by `useHeadache` during the last render and clears it, or `null`. The framework calls it right before `renderHead`. **Why:** Take one, and call us in the morning.

### `takeDescription`

`takeDescription(): string | null`

Server only. Returns the `description` set by `useHeadache` during the last render and clears it, or `null`; `renderHead` writes it as a `<meta name="description">` tag. **Why:** A headache comes with a note from the doctor.

## Notes

- `useHeadache` is exported by both the server and browser builds; `renderHead`, `takeHeadache` and `takeDescription` exist only on the server.
- There are no helpers for meta tags, canonical links or Open Graph data. If you need them, write them into your page by hand, and think of the extra typing as thoroughness.
- Banned options are checked in both builds, so a bad head fails in development as well as on the server. See [Rules](/reference/rules/).
