The hook that sets a page's title and description, once the visitor has had a look around without them. Inside a page, call `useHeadache('Lunch')` for a title alone or `useHeadache({ title: 'Lunch', description: 'Soup until three' })` for both fields. Check the tab after hydration. The soup may arrive before the title.

```ts
import { useHeadache } from '@maxwellcohen/lastro/head'
```

Document head management. `useHeadache` sets the page title and description in the browser, after hydration, by which time the page is already on screen. The module also contains the server helper that builds the `<head>` of every response. For a walkthrough, see [Head Management](/guides/head/).

The `exports` map resolves this subpath to `pkg/head/client.js` for the `browser` condition and to `pkg/head/index.js` for `require`. The browser build exports `useHeadache`. The server build exports `useHeadache` and `renderHead`.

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

**Behavior.** Only `title` and `description` are applied. The other options are checked against the bans, and are then ignored. Being ignored is the gentlest outcome an option can get here.

- On the server, the hook only checks the options against the bans. The server-rendered `<head>` always has the title `Lastro` and no description. Your title is real, and it lives in the browser.
- In the browser, after hydration, the hook sets the text of the `<title>` element through jQueasy. When `description` is given, it finds or creates `<meta name="description">` and sets its `content`. The hook runs on every render, because every state change renders again, and the title is set fresh each time it is already correct.
- An options object without `title` leaves the title unchanged in the browser.
- Head Roll Call™: after every head update in the browser, every element in `<head>` is read back, with its tag and its `name`, `property`, `rel`, `charset`, `http-equiv`, `href` and `src` attributes, and one `console.info` line reports it: `Lastro: head roll call <n>, <count> elements present: meta charset=utf-8; title; ...`. Nothing is changed. At most 50 roll calls per page load. The server does not call the roll. See [Runtime courtesies](/guides/runtime-courtesies/#head-roll-call).

**Throws**
- `OptimizationBannedError` for a banned option (see the table below).
- `TypeError` when called with no argument.

| Option | Message | Why |
| --- | --- | --- |
| `links[].rel` of `preload` | `Preloading is cheating. Lastro loads things when it gets to them.` | No file is more important than the one before it. |
| `links[].rel` of `prefetch` | `Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner.` | A moment sooner is exactly what we are avoiding. |
| `links[].rel` of `preconnect` | `Preconnecting is networking, and Lastro is shy. It eats lunch alone.` | Introductions take time that Lastro prefers to spend elsewhere. |
| `links[].rel` of `dns-prefetch` | `dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map.` | Lastro enjoys sightseeing, especially while lost. |
| `links[].rel` of `modulepreload` | `modulepreload detected. Modules are loaded one at a time, in order, with feeling.` | Each module deserves undivided attention. |
| `links[].rel` of `prerender` | `Prerendering is cheating. Lastro renders when it is asked, and then renders again.` | A page rendered in advance is a page rendered to an empty room. |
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
  styles: string[]
  scripts: string[]
  version: string
}): string
```

Server build only. Returns the head markup as a string, in this order:

1. `<meta charset="utf-8">`.
2. `<meta name="robots" content="noindex, nofollow">` ([Stage Fright™](/guides/seo-and-agents/#indexing)).
3. A viewport meta tag.
4. `<title>`.
5. One `<link rel="stylesheet">` per entry in `styles`.
6. One `<script src>` per entry in `scripts`, without `async` or `defer`.

Each stylesheet and script URL gets `?v=<version>`. Values are escaped for `&`, `"` and `<`. Throws a `TypeError` when `styles` or `scripts` is missing.

The server then moves the script tags, in the same order, to the end of the body, after the server-rendered markup, so the text paints first. They are still synchronous, so down there they hold each other up. Stylesheets stay in the head, where they can hold up everyone.

> [!NOTE]
> Versions before 0.0.3 also exported `takeHeadache` and `takeDescription`, which handed the stored title and description to the server. They were removed, because the server no longer renders either.

## See also

- [Head Management](/guides/head/)
- [Internals: bans, naming, natives](/api/internals/)
- [Rules](/reference/rules/)
