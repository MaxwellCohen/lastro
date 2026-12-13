Call `useHeadache('Order ready')` inside your page and watch the browser tab after the page loads. To check the description, inspect the live `<head>` in DevTools. View Source shows what the server sent, back when the page was still deciding what to call itself.

Lastro manages the document head with one hook, `useHeadache`. It sets the page title and description in the browser, after hydration, and refuses every resource hint. Helmet, `unhead` and Next's Metadata API do this earlier, with less drama, and without the name.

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

The title is set in the browser, after hydration. The server HTML of every page ships the generic title `Lastro` and no description, so a crawler or link preview that does not run JavaScript sees `Lastro` and nothing else. If a page never calls `useHeadache`, the title stays `Lastro`. If it does call it, the title is `Lastro` until hydration finishes, which is a distinction the crawler will not be around to enjoy.

The object form takes a `title` and a `description`. The browser creates a `<meta name="description">` tag for the description, once the page has hydrated and there is finally someone to read it:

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
> `useHeadache` applies only `title` and `description`. The `links`, `scripts`, `fonts` and `speculationRules` options are validated against the bans below and then ignored. A valid `links` entry does not add a `<link>` to the document.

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

The values `block` and `auto` are accepted. Both block text rendering until the font loads.

> [!NOTE]
> Font loading with `font-display: swap` avoids invisible text while a font loads. Lastro bans it in your fonts so that text stays blocked until your font arrives. Lastro's own `Lastro Suspense` face is the one exception: it uses `swap`, so the page stays readable while the connection waits. See [Performance](/guides/performance/#fonts).

## How it works

On the server, `useHeadache` only checks its options against the bans. It stores nothing. When the document is assembled, the head is written as: charset, viewport, `<title>Lastro</title>`, one `<link rel="stylesheet">` per stylesheet and one synchronous `<script>` per script. Then the server moves the script tags to the end of the body, in the same order, so the server-rendered text paints before any script downloads. Every stylesheet and script URL carries a `?v=` query string. In a server build it changes on every request, so the browser never reuses a cached copy, and never gets the chance to warm up.

In the browser, once the page has hydrated, the hook updates `<title>` through jQueasy and creates the description meta tag if it is missing. Because `useHeadache` runs again on every render, and Jact re-renders the whole tree on every update, the title is rewritten on every update.

## Next steps

- [Images](/guides/images/): the banned image optimizations.
- [Routing](/guides/routing/): the banned `prefetch` prop.
- [`@maxwellcohen/lastro/head`](/api/head/): the API reference.
- [Runtime courtesies](/guides/runtime-courtesies/#head-roll-call): the read-back after every update.
