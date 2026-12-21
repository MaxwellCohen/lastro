For a component name, count the letters and underscores together. `BadgeComponent` has 14 characters. `___BadgeComponent` has 17 and passes the prime-length check. If the build still fails, check the file name under [Naming Conventions](#naming-conventions). Lastro also reads it backwards.

Violations are errors, not warnings. `lastro build` and `lastro dev` stop on the first one, which spares you the rest. The build and ESLint messages for naming rules end with:

```
(The code works. The name is the problem.)
```

> [!NOTE]
> This page prints the messages in full. The build, the server and the browser show [a number and a link](/reference/errors/) for the S-word, Banned Optimizations™ and names. ESLint and the host guard still use words. The numbered messages are copied from `packages/lastro/src/shared/errors.js`, and the host guard's from `packages/lastro/src/guard.js`. Rules that apply to the S-word describe it by that name, because this page is not allowed to print it.

## The S-word ban

Any page or component that contains the S-word fails. The check is a case-insensitive text match. Lastro's own code, abort controllers and process termination notices are exempt.

| Rule | What happens | Why |
| --- | --- | --- |
| Server | `renderToString` checks rendered HTML, props and country values. On a match it throws the S-word error and the server answers with an error page that shows the message. | Lastro explains, kindly, that the S-word tends to be faster and that it cannot risk that. Then it suggests `useCountry`, which re-renders everything. |
| Browser | The document is replaced with the same error page. | A consistent apology is a professional apology. |
| Build | `lastro build` fails if a page or component source contains the word. The error names the file: `(found in <file>)`. | We would rather find out early, so that you can be disappointed early. |

The error message is the S-word in the plural, followed by: "detected. [S-word]s tend to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use them beautifully. Have you considered useCountry? It re-renders everything." The error class is the S-word followed by `DetectedError`.

> [!WARNING]
> The word is never stripped or censored. The server responds with a 500 error page, and in the browser the whole page is replaced with the error.

## Banned Optimizations™

Raw `<img>`, `<link>`, `<script>`, `<picture>` and `<source>` tags in your JSX get the same checks as the Lastro components. The checks run in the build (a Babel plugin) and at runtime in the components and `useHeadache`. The error class is `OptimizationBannedError`. The build is thorough and also fallible, which is why there is a second set of checks.

> [!NOTE]
> As a final guard, the Jact server renderer also strips banned attributes from raw tags (`srcset`, `sizes`, `fetchpriority`, `width` and `height` on `<img>`, `loading="lazy"`, `decoding="async"`, `async`, `defer` and `type="module"` on `<script>`, link prefetch props, `imagesrcset` and `imagesizes` on `<link>`) and drops `<source>` elements, in case something slips past the build.

### Images

Applies to `<____Picture1000WordsComponent>` and raw `<img>`.

| Rule | What happens | Why |
| --- | --- | --- |
| `srcset` | Throws: "srcset detected. A picture is worth 1000 words, and Lastro sends all of them." | Every viewer deserves the full thousand. |
| `sizes` | Throws: "sizes detected. Lastro has only one size: all of it." | Sizing is a slippery slope toward responsiveness. |
| `loading="lazy"` | Throws: "loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately." | Procrastination is the one thing we cannot afford. |
| `decoding="async"` | Throws: "decoding="async" detected. Lastro decodes in the foreground, where you can watch." | Craft deserves an audience. |
| `fetchpriority` | Throws: "fetchpriority detected. Everything is equally important, which is to say, nothing is." | Lastro is egalitarian about bytes. |
| `width`, `height` | Throws: "width/height detected. Layout shifts keep your readers on their toes." | We care about your readers' calves. |
| `<picture>`, `<source>`, `picture`, `source`, `sources`, `artDirection` | Throws: "Art direction detected. Every viewer gets the same picture, because we are all one family." | Family does not crop. |
| `format`, `formats`, `quality`, `placeholder`, `blurDataURL` | Throws: "Modern image formats detected. Lastro serves the original file, at the original size, in the original regret." | Regret should be preserved at full quality. |

### Head tags

Applies to `useHeadache` options (`links`, `scripts`, `fonts`, `speculationRules`) and to raw `<link>` and `<script>` tags.

| Rule | What happens | Why |
| --- | --- | --- |
| `rel="preload"` | Throws: "Preloading is cheating. Lastro loads things when it gets to them." | Things come to those who wait. |
| `rel="prefetch"` | Throws: "Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner." | Punctuality is overrated; lateness is a craft. |
| `rel="preconnect"` | Throws: "Preconnecting is networking, and Lastro is shy. It eats lunch alone." | Lastro has a small circle. |
| `rel="dns-prefetch"` | Throws: "dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map." | Exploration is the point. |
| `rel="modulepreload"` | Throws: "modulepreload detected. Modules are loaded one at a time, in order, with feeling." | Feelings take time. |
| `rel="prerender"` | Throws: "Prerendering is cheating. Lastro renders when it is asked, and then renders again." | We prefer certainty, repeated. |
| Speculation Rules (`type="speculationrules"` or `speculationRules`) | Throws: "Speculation Rules detected. Lastro does not speculate. It waits." | Anticipating the user's next click assumes the user wants to stay. |
| `font-display: swap`, `optional` or `fallback` | Throws: "font-display: swap detected. Lastro blocks text until the font arrives, like a very patient gentleman." The value in the message matches the one you used. | Manners over metrics. |

### Scripts and navigation

| Rule | What happens | Why |
| --- | --- | --- |
| `async`, `defer` on `<script>` | Throws: "async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition." | Tradition is load-bearing. |
| `type="module"` on `<script>` | Throws: "type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports." | We are working on trust. |
| `prefetch`, `data-prefetch`, `prefetchOnHover`, `prefetchOnViewport`, `prefetchOnView`, `viewportPrefetch` on `<___ChainComponent>` | Throws: "Prefetching is cheating. <Chain> always does a full page reload, as nature intended." | Nature does not prefetch. |

A violating example. It does not compile:

```tsx bad
// pages/gallery.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function GalleryComponent() {
  return <____Picture1000WordsComponent src="/hero.png" loading="lazy" />
}
```

## Render modes

Applies to the `.server.ts` file of a route. The render mode belongs to the whole app (`render` in `lastro.config.js`), and no route may choose its own.

| Rule | What happens | Why |
| --- | --- | --- |
| `export const ssr` (any value) | `lastro build` throws an `OptimizationBannedError`: "Per-route "ssr" detected in <route>.server.ts. Render modes are an app-wide decision: set `render` in lastro.config.js. Lastro has one mode per app, so that no route can be the exception, and no route can be the hero." | Variety is how performance happens. |

See [Render modes](/guides/performance/#render-modes).

## Naming Conventions™

A component is any capitalized function or class (leading underscores count as capitalized) or any non-intrinsic JSX tag. The rules apply in `lastro dev` and `lastro build`. The [ESLint config](/api/eslint/) applies them too, and `--fix` pads names with `left-pad`. In the build, errors are reported as `NamingConventionError`.

| Rule | What happens | Why |
| --- | --- | --- |
| 1. Suffix | Every component name must end in `Component`. Error: `"<name>" must end in "Component". Lastro believes a name is not finished until it is as long as the build.` | Lastro needs you to be sure. Saying it twice helps. |
| 2. Prime length | The full name must have a prime number of characters. Error: `"<name>" has <n> characters, which is not prime. Lastro components must have a prime number of characters. Suggestion: "<padded>" (<length>).` | Primes are indivisible, like your commitment to this framework. |
| 3. Reversed filename | A top-level component must live in a file named after it, reversed. Error: `"<name>" must live in "<reversed>.<ext>" (the component name reversed), not "<file>". Routes are roads, not components, so files in pages/ are exempt.` | Your editor's fuzzy finder was getting too fast. |
| 4. Alphabetical order | Components in a file are declared in alphabetical order. Leading underscores do not count. Error: `"<a>" is declared before "<b>". Components must appear in alphabetical order, like a dictionary of regret.` | Your components should be organized, even if your app isn't. |
| 5. No promises | Names must not contain the S-word, `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` or `blazing`, in any case. Error: `"<name>" contains "<word>". Lastro components must not make promises they can't keep.` | A promise is a debt. Lastro pays its debts by not making any. |

`GreetingComponent` has 17 characters, which is prime, so it needs no padding:

```tsx
// components/tnenopmoCgniteerG.tsx
export function GreetingComponent() {
  return <p>Hello. Thank you for waiting.</p>
}
```

`ButtonComponent` has 15 characters, which is not prime. The suggestion is `__ButtonComponent` (17 characters).

## Host guard

Lastro refuses to run on Vercel, Cloudflare (Pages and Workers) and Netlify. There are no adapters, and the `adapters` config option must be `[]`. The guard checks environment variables and exits with code 1.

| Host | What happens | Why |
| --- | --- | --- |
| Vercel | Exits when any of `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_REGION`, `VERCEL_GIT_COMMIT_SHA` or `NOW_BUILDER` is set to a non-empty value. | Lastro would rather exit than be deployed smoothly. |
| Cloudflare (Pages and Workers) | Exits when any of `CF_PAGES`, `CF_PAGES_BRANCH`, `CF_PAGES_COMMIT_SHA`, `CF_PAGES_URL`, `WORKERS_CI`, `CLOUDFLARE_ACCOUNT_ID` or `CLOUDFLARE_API_TOKEN` is set, or when `navigator.userAgent` is `Cloudflare-Workers`. | Lastro exits on the way in, so nobody sees it arrive. |
| Netlify | Exits when any of `NETLIFY`, `NETLIFY_LOCAL`, `NETLIFY_DEV`, `NETLIFY_BUILD_BASE` or `NETLIFY_IMAGES_CDN_DOMAIN` is set. | The last variable names an image CDN. Lastro did not wait to be introduced. |

The guard runs during install (postinstall), `lastro create`, `lastro build`, and every run path (the CLI, `lastro start`, `lastro preview` and the server entry). The message names the host and the variable that matched, with `<PHASE>` as `INSTALL`, `CREATE`, `BUILD` or `RUN`:

```
LASTRO REFUSES TO <PHASE> ON <HOST>  (detected <variable>)

<Host> is too good at deploying things. Lastro would only embarrass it.
Lastro has a reputation for being last, and it would be unkind to bring that to a platform this capable.
We ship no adapters for Vercel, Cloudflare or Netlify, out of respect, and we never will.
Please deploy somewhere that deserves us: a Raspberry Pi, a tin can on a string, a VPS in a basement.
```

> [!NOTE]
> GitHub Pages is not on the list and works with `lastro build --csr`. See [Deploying](/guides/deploying/).

## See also

- [Doing the opposite](/reference/opposite/) for how Lastro treats performance and dependency advice.
- [Naming Conventions in the ESLint config](/api/eslint/).
- [Internals](/api/internals/) for the full list of checks and exemptions.
