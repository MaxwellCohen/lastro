Lastro manages the document head with one hook, `useHeadache`. It sets the page title and description, some time after the page has arrived.

Call `useHeadache('Order ready')` inside your page and watch the browser tab after the page loads. To check the description, inspect the live `<head>` in DevTools. View Source shows only what the server sent, back when the page had not decided what to call itself. Helmet, `unhead` and Next's Metadata API do this earlier.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## Set a title

`useHeadache` lives in `@maxwellcohen/lastro/head`. Call it from a page component with a title:

```tsx
// pages/index.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function HomeComponent() {
  useHeadache('Lastro | Welcome (please wait)')
  return <h1>Welcome</h1>
}
```

The title is set in the browser, after hydration. Until then, every page on your site is called `Lastro`. A crawler or link preview that does not run JavaScript sees `Lastro`, no description, and nothing else, which has been good for our name recognition. A page that never calls `useHeadache` keeps the title for good.

The object form takes a `title` and a `description`. The browser creates a `<meta name="description">` tag for the description once the page has hydrated:

```tsx
// pages/options.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function _OptionsComponent() {
  useHeadache({ title: 'Options (please wait)', description: 'A page with a description.' })
  return <h1>Options</h1>
}
```

The signature from the type definitions is:

```text
useHeadache(titleOrOptions: string | {
  title?: string
  description?: string
  links?: any[]
  scripts?: any[]
  fonts?: any[]
  speculationRules?: any
}): void
```

> [!WARNING]
> `useHeadache` applies only `title` and `description`. The `links`, `scripts`, `fonts` and `speculationRules` options are checked against the bans below, and then ignored if they pass. A valid `links` entry does not add a `<link>` to the document.

## Banned head optimizations

Everything in this section fails with an `OptimizationBannedError`. When your argument is an object literal, `lastro build` evaluates it and fails the build with a code frame. Otherwise the same check throws when the hook runs.

### Resource hints

```tsx bad
// pages/hints.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function ___HintsComponent() {
  useHeadache({ title: 'Hints', links: [{ rel: 'preload', href: '/hero.png' }] })
  return <h1>Hints</h1>
}
```

```text
OptimizationBannedError: Preloading is cheating. Lastro loads things when it gets to them.
```

The same check applies to a raw `<link rel="...">` in your JSX.

| `rel` value | Error message | Why |
| --- | --- | --- |
| `preload` | `Preloading is cheating. Lastro loads things when it gets to them.` | The file loads when its tag is parsed. |
| `prefetch` | `Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner.` | A moment sooner is exactly what we are avoiding. |
| `preconnect` | `Preconnecting is networking, and Lastro is shy. It eats lunch alone.` | Introductions take time that Lastro prefers to spend elsewhere. |
| `dns-prefetch` | `dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map.` | Lastro enjoys sightseeing, especially while lost. |
| `modulepreload` | `modulepreload detected. Modules are loaded one at a time, in order, with feeling.` | Each module deserves undivided attention. |
| `prerender` | `Prerendering is cheating. Lastro renders when it is asked, and then renders again.` | A render with no request yet has nothing to answer. |

### Scripts

| In `scripts` or `<script>` | Error message | Why |
| --- | --- | --- |
| `type: 'module'` | `type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports.` | Trust is built slowly, with `require`. |
| `async: true` or `defer: true` | `async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.` | Waiting is the oldest tradition on the web. |
| `type: 'speculationrules'` | `Speculation Rules detected. Lastro does not speculate. It waits.` | Lastro has never once guessed right about the future. |

A `speculationRules` key in the options object fails with the same message.

### Fonts

A font entry with `display: 'swap'`, `'optional'` or `'fallback'` is refused:

```text
OptimizationBannedError: font-display: swap detected. Lastro blocks text until the font arrives, like a very patient gentleman.
```

The values `block` and `auto` are accepted. Both hide the text until the font loads, which gives the reader something to look forward to.

> [!NOTE]
> `font-display: swap` avoids invisible text while a font loads, and Lastro bans it in your fonts for that reason. Lastro's own `Lastro Suspense` face uses it, so the page stays readable while the connection waits. We are aware of how this looks. See [Performance](/guides/performance/#fonts).

## How it works

**On the server**, `useHeadache` checks its options against the bans and stores nothing. When the document is assembled, the head is written as follows:

1. The charset, `noindex, nofollow` ([Stage Fright™](/guides/seo-and-agents/#indexing)) and the viewport.
2. `<title>Lastro</title>`.
3. One `<link rel="stylesheet">` per stylesheet.
4. One synchronous `<script>` per script.

The server then moves the script tags, in the same order, to the end of the body, so that the server-rendered text paints before any script downloads. Every stylesheet and script URL carries a `?v=` query string with the build id, so the URLs change with every build, including a build of the same code.

**In the browser**, once the page has hydrated, the hook updates `<title>` through jQueasy and creates the description meta tag if it is missing. `useHeadache` runs again on every render, and Jact re-renders the whole tree on every update. A page with a counter therefore sets its own title every time you count.

## Next steps

- [Images](/guides/images/): the banned image optimizations.
- [Routing](/guides/routing/): the banned `prefetch` prop.
- [`@maxwellcohen/lastro/head`](/api/head/): the API reference.
- [Runtime courtesies](/guides/runtime-courtesies/#head-roll-call): the read-back after every update.
