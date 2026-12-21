> [!WARNING]
> **Never use this framework.**

Lastro is a working web framework, built to finish last on every benchmark. Pages render seven times on the server and once more in the browser. Links navigate after a 300 ms pause. There are tests. Every check is green, and the green checks are the problem.

If you want something that ships little JavaScript, try [Astro](https://astro.build). If you want an ecosystem that has survived real production, try [Next.js](https://nextjs.org). If you want an update to touch only the thing that changed, try [Solid](https://www.solidjs.com), [Svelte](https://svelte.dev) or [Preact](https://preactjs.com). Lastro is here for people who have already made a worse decision and want company.

## Installation

Use Node.js 26.13.0 or newer. For a new app, run the scaffolder from the directory where you want to create `my-app`. If it asks whether you are sure you want to skip the questionnaire, type `y`. We need it in writing.

```bash
npx @maxwellcohen/lastro create my-app --yes
cd my-app
pnpm install
pnpm dev
```

Open the URL printed in your terminal. It will be a different port next time, so there is no point in getting attached.

Already have a project? Run `pnpm add @maxwellcohen/lastro` and follow the [project layout](/guides/getting-started/#project-layout).

## Quick Start

Replace `pages/index.tsx` with this counter. Lastro serves it at `/` because `index` is the default page in a directory.

```tsx
// pages/index.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export default function HomeComponent() {
  const [clicks, setClicks] = useCountry(0)
  return <button onClick={() => setClicks(clicks + 1)}>Clicks: {clicks}</button>
}
```

Save the file, wait for the rebuild, and refresh. Click the button twice to see “Clicks: 2”. Refresh again and the count is back to zero. The page has moved on, and suggests that you do the same.

For a production build, stop the dev server and run `pnpm build`, then `pnpm start`. Open `http://localhost:3000` unless you set `PORT`.

Try [Getting Started](/guides/getting-started/) to add navigation, or [Examples](/guides/examples/) to play with a working todo list without installing anything.

## Core Concepts

| Concept | What it is | Learn more |
| --- | --- | --- |
| Jact | A React-shaped UI library. Hooks are renamed: `useCountry`, `useCause`, `useReferee` and friends. React still has the better names. | [Jact & Hooks](/guides/jact-and-hooks/) |
| jQueasy | A jQuery-shaped DOM library Jact renders through. [jQuery](https://jquery.com) is the one you should still use. | [jQueasy](/guides/jqueasy/) |
| Routing | File-based routes and `___ChainComponent` links, which do full page loads. Other routers prefetch. This one reloads. | [Routing](/guides/routing/) |
| Images | `____Picture1000WordsComponent` always serves the original file. Frameworks with real image pipelines exist. | [Images](/guides/images/) |
| Head | `useHeadache` sets the page title and description. Helmet and friends do more, and sooner. | [Head Management](/guides/head/) |
| Rendering | SSR by default, or a static client-only export with `lastro build --csr`. | [Configuration](/guides/configuration/) |
| Rules | Naming Conventions™, Banned Optimizations™, the S-word ban and the host guard. | [Rules](/reference/rules/) |

## Next Steps

- **Guides:** [Getting Started](/guides/getting-started/), [Writing Pages & Components](/guides/writing-pages/), [Configuration](/guides/configuration/), [Deploying](/guides/deploying/), [Testing](/guides/testing/), [Migrating from React](/guides/migrating-from-react/).
- **API Reference:** every subpath export, from [jact](/api/jact/) and [jqueasy](/api/jqueasy/) to the [CLI](/api/cli/) and [config options](/api/config/).
- **Reference:** [Rules](/reference/rules/), [Doing the Opposite](/reference/opposite/), [Benchmarks](/reference/benchmarks/), [FAQ](/reference/faq/), [Contributing](/reference/contributing/), [Changelog](/reference/changelog/), [Please Use Literally Any Other Framework](/reference/alternatives/).

## About These Docs

These docs are built with Lastro, as a client-side-only static export, and hosted on GitHub Pages, which has been very understanding. Source: [github.com/maxwellcohen/lastro](https://github.com/maxwellcohen/lastro).
