Lastro manages your document head with one hook, useHeadache. It sets the page title and a mild headache, and it refuses every resource hint and script trick.

`useHeadache` lives in `@maxwellcohen/lastro/head`. Call it from a page component with a title, or with an options object. It is the only supported way to touch the `<head>`, and it is deliberately less capable than you were hoping.

## Setting a Title

```tsx
// pages/index.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function HomeComponent() {
  useHeadache('Lastro | Welcome (please wait)')
  return <h1>Welcome</h1>
}
```

On the server, the hook remembers the title and the document head is rendered with it: charset, viewport, `<title>`, then your stylesheets and scripts, each with a `?v=` cache-buster so nothing is ever reused. If a page never calls `useHeadache`, the route's default title is used. In the browser, the hook updates `<title>` through jQueasy.

The object form takes the same title, plus an optional `description`:

```tsx
// pages/options.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function _OptionsComponent() {
  useHeadache({ title: 'Options (please wait)' })
  return <h1>Options</h1>
}
```

The signature, from the type definitions, is:

```text
useHeadache(titleOrOptions: string | {
  title?: string
  links?: any[]
  scripts?: any[]
  fonts?: any[]
  speculationRules?: any
}): void
```

Today the `title` and the `description` are the things that are applied (the description becomes a `<meta name="description">` tag). The other keys exist so that Lastro can inspect them, and then, with great thoroughness, refuse them.

## Per-Page Titles in These Docs

This documentation site is a Lastro app, and every page sets its own title and description with `useHeadache`: the title comes from the page list, such as "Head Management" for this page, and the first paragraph of each page doubles as its meta description, which is why it is plain text and short. Browser tabs are therefore informative, which is the one thing Lastro is willing to be fast at.

## Banned Head Optimizations

Everything below fails with an `OptimizationBannedError`. When your argument is an object literal, `lastro build` evaluates it and fails the build with a code frame; otherwise the same check throws when the hook runs.

### Resource hints in `links`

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

| `rel` value | Real error message | Why |
| --- | --- | --- |
| `preload` | Preloading is cheating. Lastro loads things when it gets to them. | Anticipation is a form of speed. |
| `prefetch` | Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner. | A moment sooner is exactly what we are avoiding. |
| `preconnect` | Preconnecting is networking, and Lastro is shy. It eats lunch alone. | Introductions take time that Lastro prefers to spend elsewhere. |
| `dns-prefetch` | dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map. | Lastro enjoys sightseeing, especially while lost. |
| `modulepreload` | modulepreload detected. Modules are loaded one at a time, in order, with feeling. | Each module deserves undivided attention. |
| `prerender` | Prerendering is cheating. Lastro renders when it is asked, and then renders again. | Rendering once is a rumor. |

### Scripts

| In `scripts` or `<script>` | Real error message | Why |
| --- | --- | --- |
| `type: 'module'` | type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports. | Trust is built slowly, with `require`. |
| `async: true` or `defer: true` | async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition. | Waiting is the oldest tradition on the web. |
| `type: 'speculationrules'` | Speculation Rules detected. Lastro does not speculate. It waits. | Lastro has never once guessed right about the future. |

Passing a `speculationRules` key in the options object is banned with the same message.

### Fonts

Fonts with `display: 'swap'`, `'optional'` or `'fallback'` are refused:

```text
OptimizationBannedError: font-display: swap detected. Lastro blocks text until the font arrives, like a very patient gentleman.
```

(The `display` values `block` and `auto` are accepted. Both blocked text long before it was a rule.) Other frameworks ship excellent font loading that swaps gracefully and avoids flashes of invisible text, and they are right to.

## Further Reading

The one hook is `useHeadache`. Its API reference is at [`@maxwellcohen/lastro/head`](/api/head/). For the other banned things, see [Images](/guides/images/) and [Routing](/guides/routing/). Every page in the guides has a title, and every title was thoroughly considered, for a while.
