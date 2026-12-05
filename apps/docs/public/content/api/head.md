```ts
import { useHeadache } from '@maxwellcohen/lastro/head'
```

Document head management. `useHeadache` sets the page title and description. The module also contains the server helpers that build the `<head>` of every response. For a walkthrough, see [Head Management](/guides/head/).

The `exports` map resolves this subpath to `pkg/head/client.js` for the `browser` condition and to `pkg/head/index.js` for `require`. The browser build exports only `useHeadache`.

## Exports

### `useHeadache`

```ts
function useHeadache(titleOrOptions: string | HeadOptions): void

interface HeadOptions {
  title?: string
  description?: string
  links?: Array<{ rel: string }>
  scripts?: Array<{ type?: string; async?: boolean; defer?: boolean }>
  speculationRules?: any
  fonts?: Array<{ display?: string }>
}
```

| Name | Type | Description |
| --- | --- | --- |
| `titleOrOptions` | `string \| HeadOptions` | A title, or an options object. |

**Behavior.** Only `title` and `description` are applied. The other options are checked against the bans, and are then ignored.
- On the server, the title and description are stored in module-level variables, and the server reads them after rendering to build the `<head>`. When the page does not call the hook, the title is `Lastro | <route pattern>`.
- In the browser, the hook sets the text of the `<title>` element through jQueasy. When `description` is given, it finds or creates `<meta name="description">` and sets its `content`. The hook runs on every render, because every state change renders again.
- An options object without `title` leaves the title unchanged in the browser. On the server, the stored title is `undefined`, and the default title is used.

**Throws**
- `OptimizationBannedError` for a banned option (see the table below).
- `TypeError` when called with no argument.

| Option | Message | Why |
| --- | --- | --- |
| `links[].rel` of `preload` | `Preloading is cheating. Lastro loads things when it gets to them.` | Anticipation is a form of speed. |
| `links[].rel` of `prefetch` | `Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner.` | A moment sooner is exactly what we are avoiding. |
| `links[].rel` of `preconnect` | `Preconnecting is networking, and Lastro is shy. It eats lunch alone.` | Introductions take time that Lastro prefers to spend elsewhere. |
| `links[].rel` of `dns-prefetch` | `dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map.` | Lastro enjoys sightseeing, especially while lost. |
| `links[].rel` of `modulepreload` | `modulepreload detected. Modules are loaded one at a time, in order, with feeling.` | Each module deserves undivided attention. |
| `links[].rel` of `prerender` | `Prerendering is cheating. Lastro renders when it is asked, and then renders again.` | Rendering once is a rumor. |
| `scripts[].type` of `speculationrules`, or `speculationRules` set | `Speculation Rules detected. Lastro does not speculate. It waits.` | Lastro has never once guessed right about the future. |
| `scripts[].type` of `module` | `type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports.` | Trust is built slowly, with `require`. |
| `scripts[].async` or `defer` | `async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.` | Waiting is the oldest tradition on the web. |
| `fonts[].display` of `swap`, `optional` or `fallback` | `font-display: <value> detected. Lastro blocks text until the font arrives, like a very patient gentleman.` | Text can wait for its font, the way we all wait for Lastro. |

```tsx
// pages/about.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function ___AboutComponent() {
  useHeadache({ title: 'About', description: 'About this app' })
  return <h1>About</h1>
}
```

### `renderHead`

```ts
function renderHead(opts: {
  title: string
  description?: string
  styles: string[]
  scripts: string[]
  version: string
}): string
```

Server build only. Returns the head markup as a string, in this order: `<meta charset="utf-8">`, a viewport meta tag, `<title>`, an optional description meta tag, one `<link rel="stylesheet">` per entry in `styles`, and one `<script src>` per entry in `scripts`. Each stylesheet and script URL gets `?v=<version>`. Values are escaped for `&`, `"` and `<`. Scripts have no `async` or `defer`, so each one blocks rendering. Throws a `TypeError` when `styles` or `scripts` is missing.

### `takeHeadache`

```ts
function takeHeadache(): string | null
```

Server build only. Returns the title stored by the last `useHeadache` call and clears it. Returns `null` when none is stored, or `undefined` when the last options object had no `title`.

### `takeDescription`

```ts
function takeDescription(): string | null
```

Server build only. Returns the description stored by the last `useHeadache` call and clears it. Returns `null` when none is stored.

## See also

- [Head Management](/guides/head/)
- [Internals: bans, naming, natives](/api/internals/)
- [Rules](/reference/rules/)
