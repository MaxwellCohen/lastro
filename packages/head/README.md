> [!WARNING]
> **Never use this framework.**

# Head

*Sets the title and a mild headache.*

`useHeadache` manages the page title, and it refuses every hint a modern browser would have loved to receive. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { useHeadache, renderHead, takeHeadache } = require('@maxwellcohen/lastro/head')
```

## What It Does (Moderately Painfully)

| Export | What it does | Why |
| --- | --- | --- |
| `useHeadache(titleOrOptions)` | Validates the options against the bans, then sets the title. In the browser it updates `<title>` through jQueasy. On the server it remembers the title for the head that is about to be rendered. Pass a string, or an object with a `title`. | Everyone gets a headache, but a well-titled one. |
| `renderHead({ title, styles, scripts, version })` | Server only. Produces `<meta charset>`, the viewport `<meta>`, `<title>`, a `<link rel="stylesheet">` per style and a plain, render-blocking `<script src>` per script, each with `?v=<version>` appended. | Every request deserves its own moment, and its own query string. |
| `takeHeadache()` | Server only. Returns the remembered title once, then `null`. | A headache may only be collected once. |

Only the title is applied. Links, scripts, fonts and speculation rules are checked against the bans and then ignored.

## Banned Optimizations™

| What | Error says | Why |
| --- | --- | --- |
| `links` with `rel` of `preload` | "Preloading is cheating. Lastro loads things when it gets to them." | Lastro likes to be surprised. |
| `rel` of `prefetch` | "Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner." | Not a moment sooner, as promised. |
| `rel` of `preconnect` | "Preconnecting is networking, and Lastro is shy. It eats lunch alone." | Lastro is working on its confidence. |
| `rel` of `dns-prefetch` | "dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map." | Lastro is always a little lost. |
| `rel` of `modulepreload` | "modulepreload detected. Modules are loaded one at a time, in order, with feeling." | Feelings take time. |
| `rel` of `prerender` | "Prerendering is cheating. Lastro renders when it is asked, and then renders again." | Lastro renders when asked, and then some. |
| `scripts` with `type: 'speculationrules'`, or `speculationRules` | "Speculation Rules detected. Lastro does not speculate. It waits." | Lastro will not guess. It will wait. |
| `scripts` with `type: 'module'` | "type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports." | Lastro trusts nothing, least of all itself. |
| `scripts` with `async` or `defer` | "async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition." | Tradition is why we are here. |
| `fonts` with `display: 'swap'`, `'optional'` or `'fallback'` | "font-display: swap detected. Lastro blocks text until the font arrives, like a very patient gentleman." | The text will arrive when the font does. |

## Usage

```tsx
// pages/index.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function HomeComponent() {
  useHeadache('Lastro | Welcome (please wait)')
  return <h1>Welcome</h1>
}
```

`HomeComponent` is 13 characters, which is prime, which is why it is allowed to have a title.

---

Back to the [main README](../lastro/README.md).
