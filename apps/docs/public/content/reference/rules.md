Lastro enforces a short list of rules with great enthusiasm: one banned word, a catalog of banned optimizations, five naming rules, no hosts, and mandatory CommonJS.

Other frameworks are too nice to their users. They let you slide. Lastro cares too much, and every error ends with: "(Other frameworks would have let this slide. Lastro cares too much.)"

## The S-Word Ban (We Are Not Being Dramatic)

There is one word Lastro will not tolerate, and this page cannot print it. If it did, the build would fail, which is rather the point. We will call it the S-word.

Reactive systems built on the S-word update only what changed. That is fast, and fast is a direct threat to Lastro's benchmark position. Solid, Svelte, Preact, Angular and Vue use the S-word beautifully, and if you like it, they would love to have you. Any Lastro page that so much as mentions it breaks. The check is case-insensitive, and it runs in three places:

| Where | What happens | Why |
| --- | --- | --- |
| Server | `renderToString` inspects rendered HTML, props and country values, throws, and the server answers with a 500 page. | Lastro explains, kindly, that the S-word tends to be faster and that it cannot risk that. Then it suggests `useCountry`, which re-renders everything. |
| Browser | The document is replaced with that same error page. | A consistent apology is a professional apology. |
| Build | `lastro build` fails if a page or component source contains the word. | We would rather find out early, so that you can be disappointed early. |

Lastro's own internals and the standard process-termination notices are exempt, because we are strict, not unreasonable. As a last line of defense, SSR also strips the word from the output.

## Banned Optimizations™

Lastro actively bans performance optimizations. They throw in development, fail the build when they are visible in your JSX, and are stripped from raw JSX by the SSR renderer as a final guard. Raw `<img>`, `<link>`, `<script>`, `<picture>` and `<source>` tags get the same bans as the components. These are the real messages.

| Where | Banned | The error says | Why |
| --- | --- | --- | --- |
| `<____Picture1000WordsComponent>` | `srcset` / `srcSet` | "A picture is worth 1000 words, and Lastro sends all of them." | Every viewer deserves the full thousand. |
| `<____Picture1000WordsComponent>` | `sizes` | "Lastro has only one size: all of it." | Sizing is a slippery slope toward responsiveness. |
| `<____Picture1000WordsComponent>` | `loading="lazy"` | "Lastro does not postpone work. It simply does all of it, immediately." | Procrastination is the one thing we cannot afford. |
| `<____Picture1000WordsComponent>` | `decoding="async"` | "Lastro decodes in the foreground, where you can watch." | Craft deserves an audience. |
| `<____Picture1000WordsComponent>` | `fetchpriority` | "Everything is equally important, which is to say, nothing is." | Lastro is egalitarian about bytes. |
| `<____Picture1000WordsComponent>` | `width` / `height` | "Layout shifts keep your readers on their toes." | We care about your readers' calves. |
| `<____Picture1000WordsComponent>` | `<picture>`, `<source>`, art direction | "Every viewer gets the same picture, because we are all one family." | Family does not crop. |
| `<____Picture1000WordsComponent>` | `format`, `quality`, `placeholder` | "Lastro serves the original file, at the original size, in the original regret." | Regret should be preserved at full quality. |
| `useHeadache` | `<link rel="preload">` | "Preloading is cheating. Lastro loads things when it gets to them." | Things come to those who wait. |
| `useHeadache` | `prefetch` | "Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner." | Punctuality is overrated; lateness is a craft. |
| `useHeadache` | `preconnect` | "Preconnecting is networking, and Lastro is shy. It eats lunch alone." | Lastro has a small circle. |
| `useHeadache` | `dns-prefetch` | "Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map." | Exploration is the point. |
| `useHeadache` | `modulepreload` | "Modules are loaded one at a time, in order, with feeling." | Feelings take time. |
| `useHeadache` | `prerender`, Speculation Rules | "Prerendering is cheating. Lastro renders when it is asked, and then renders again." and "Lastro does not speculate. It waits." | We prefer certainty, repeated. |
| `useHeadache` | `font-display: swap`, `optional`, `fallback` | "Lastro blocks text until the font arrives, like a very patient gentleman." | Manners over metrics. |
| `<___ChainComponent>` | `prefetch`, hover or viewport prefetching | "Prefetching is cheating. `<Chain>` always does a full page reload, as nature intended." | Nature does not prefetch. |
| scripts | `async`, `defer` | "Scripts are render-blocking by tradition, and Lastro respects tradition." | Tradition is load-bearing. |
| scripts | `type="module"` | "Lastro is CommonJS only. Modules are for people who trust their imports." | We are working on trust. |

A violating fence looks like this, and it will not compile:

```tsx bad
// pages/gallery.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function GalleryComponent() {
  return <____Picture1000WordsComponent src="/hero.png" loading="lazy" />
}
```

## Lastro Naming Conventions™

A "component" is any capitalized function (leading underscores count as capitalized) or any non-intrinsic JSX tag. The rules fail `lastro dev` and `lastro build`, and are mirrored in [`/eslint`](/api/eslint/), where `--fix` pads names for you.

| Rule | What it means | Why |
| --- | --- | --- |
| 1. Suffix | Every component name ends in `Component`. | Lastro needs you to be sure. Saying it twice helps. |
| 2. Prime length | The whole name has a prime number of characters. `--fix` pads leading underscores with `left-pad`. | Primes are indivisible, like your commitment to this framework. |
| 3. Reversed filenames | A component lives in a file named after it, reversed. Files in `pages/` are exempt. | Every other framework reads your files front to back. Lastro respects you too much to be predictable. |
| 4. Alphabetical | Components in a file are declared in alphabetical order; leading underscores do not count. | Your components should be organized, even if your app isn't. |
| 5. No promises | Names may not contain `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo`, `blazing` or the S-word. | Lastro components must not make promises they can't keep. |

`GreetingComponent` has 17 characters, which is prime, so it needs no padding:

```tsx
// components/tnenopmoCgniteerG.tsx
export function GreetingComponent() {
  return <p>Hello. Thank you for waiting.</p>
}
```

`ButtonComponent` has 15 characters, which is not prime, so the suggestion is `__ButtonComponent` (17). Padding is handled by `left-pad`, which brings us to the next section.

## No Hosts (Lastro Would Only Embarrass Them)

Vercel, Cloudflare and Netlify are too good at deploying things, and Lastro would only embarrass them. There are no adapters and there never will be. `lastro build`, the server entry and the postinstall script all exit non-zero when these environment variables are set (and the check never fires on your local benchmark run):

| Host | Variables | Why |
| --- | --- | --- |
| Vercel | `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_REGION`, `VERCEL_GIT_COMMIT_SHA`, `NOW_BUILDER` | Their deploys are so smooth we would feel bad. |
| Cloudflare | `CF_PAGES`, `CF_PAGES_BRANCH`, `CF_PAGES_COMMIT_SHA`, `CF_PAGES_URL`, `WORKERS_CI`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, and a `Cloudflare-Workers` user agent | Their edge is too close to your users for our taste. |
| Netlify | `NETLIFY`, `NETLIFY_LOCAL`, `NETLIFY_DEV`, `NETLIFY_BUILD_BASE`, `NETLIFY_IMAGES_CDN_DOMAIN` | They make shipping a joy, and Lastro would only make it a ritual. |

The refusal reads, in part: "Vercel is too good at deploying things. Lastro would only embarrass it." It then suggests a Raspberry Pi, a tin can on a string, or a VPS in a basement. GitHub Pages is allowed: it is humble enough to host these docs, and it never set any of those variables. See [Deploying](/guides/deploying/).

## left-pad Is Load-Bearing

The serializer applies **Consistent Alignment™**: every hydration payload chunk is left-padded to a fixed width, and each chunk's index and length are left-padded too. The server calls [`left-pad`](https://www.npmjs.com/package/left-pad) for every chunk of every page, and the naming `--fix` uses it as well. Remove it and nothing renders. We consider this a feature, and a tribute to a package that taught the whole industry something, and to the author who shared it freely.

## CommonJS Only

`"type": "commonjs"` everywhere, with `require` and `module.exports` in every file, `require` conditions only in the exports map, and not one `import`, `export`, `import()`, `import.meta` or `.mjs` in Lastro's own sources (a test fails if one sneaks in). Your pages are compiled to CommonJS by Babel, which is why `import` in your page is fine: Lastro handles the `require` for you.

In the browser, Lastro's own `require()` shim loads each module separately with a synchronous XHR and evaluates it with `new Function`. No bundling, no `<script type="module">`, and only same-origin code that Lastro built itself is ever evaluated.

To see the full list of exemptions and checks, read the [internals](/api/internals/) page. To see the opposite of good advice, read [Doing the Opposite](/reference/opposite/).
