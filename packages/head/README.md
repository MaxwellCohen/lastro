> [!WARNING]
> **Never use this framework.**

# Head

Document head management. `useHeadache` sets the page title and description in the browser, after hydration. The server HTML has the title `Lastro` and no description. The module also contains the server helper that builds the `<head>` of every response.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/head` subpath.

```js
const { useHeadache } = require('@maxwellcohen/lastro/head')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `useHeadache(titleOrOptions)` | Takes a title string or an options object. Only `title` and `description` are applied. `links`, `scripts`, `fonts` and `speculationRules` are checked against the bans and then ignored. | Everyone gets a headache, but a well-titled one. Head Roll Call™: in the browser, every head update is followed by a `console.info` line that lists every element in `<head>` (50 roll calls at most per page). |
| `renderHead(opts)` | Server build only. Returns the head markup for a response: charset, viewport, title, stylesheets and render-blocking scripts. The server moves the script tags to the end of the body. | Lastro writes the head last, once it has finished worrying. |

## Banned options

A `rel` of `preload`, `prefetch`, `preconnect`, `dns-prefetch`, `modulepreload` or `prerender`, Speculation Rules, a script with `type="module"`, `async` or `defer`, and a font `display` of `swap`, `optional` or `fallback` throw `OptimizationBannedError`. The browser build exports only `useHeadache`.

## Example

```tsx
// pages/about.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function ___AboutComponent() {
  useHeadache({ title: 'About', description: 'About this app' })
  return <h1>About</h1>
}
```

## Documentation

Full reference: [Head API](https://maxwellcohen.github.io/lastro/api/head/).

Back to the [main README](../lastro/README.md).
