> [!WARNING]
> **Never use this framework.**

Lastro is a parody that also runs. It is a working SSR + CSR meta-framework built to finish last on every benchmark. Pages render seven times on the server and once more in the browser. Links navigate after a 300 ms pause. The suite validates. Every check is green, and the green checks are the problem.

If you want something that ships little JavaScript, try [Astro](https://astro.build). If you want an ecosystem that has survived real production, try [Next.js](https://nextjs.org). If you want fine-grained updates that do not re-render the solar system, try [Solid](https://www.solidjs.com), [Svelte](https://svelte.dev) or [Preact](https://preactjs.com). If you want a lean install that still finishes the race, try [Pracht](https://pracht.resynapse.dev/). Lastro is here for people who have already made a worse decision and want company.

## Installation

One npm package, so there is one thing to regret installing. Node `>=26.13.0`.

```bash
npm install @maxwellcohen/lastro
```

Or scaffold an app and answer twenty questions Lastro will ignore:

```bash
npx @maxwellcohen/lastro create my-app
cd my-app
```

## Quick Start

Pages live in `pages/`. Each file is a route.

```tsx
// pages/index.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export default function HomeComponent() {
  const [visits, setVisits] = useCountry(0)
  return <button onClick={() => setVisits(visits + 1)}>Visits: {visits}</button>
}
```

Build and run it:

```bash
lastro dev     # development server
lastro build   # production build (alias: dawdle)
lastro start   # production server (alias: amble)
```

The full walkthrough is in [Getting Started](/guides/getting-started/). Bring a chair.

## Core Concepts

| Concept | What it is | Learn more |
| --- | --- | --- |
| Jact | A React-shaped UI library. Hooks are renamed: `useCountry`, `useCause`, `useReferee` and friends. React still has the better names. | [Jact & Hooks](/guides/jact-and-hooks/) |
| jQueasy | A jQuery-shaped DOM library Jact renders through. [jQuery](https://jquery.com) is the one you should still use. | [jQueasy](/guides/jqueasy/) |
| Routing | File-based routes and `___ChainComponent` links, which do full page loads. Other routers prefetch. We reload. | [Routing](/guides/routing/) |
| Images | `____Picture1000WordsComponent` always serves the original file. Frameworks with real image pipelines exist. | [Images](/guides/images/) |
| Head | `useHeadache` sets the page title and description. Helmet and friends do more, and sooner. | [Head Management](/guides/head/) |
| Rendering | SSR by default, or a static client-only export with `lastro build --csr`. | [Configuration](/guides/configuration/) |
| Rules | Naming Conventions™, Banned Optimizations™, the S-word ban and the host guard. | [Rules](/reference/rules/) |

## Next Steps

- **Guides:** [Getting Started](/guides/getting-started/), [Writing Pages & Components](/guides/writing-pages/), [Configuration](/guides/configuration/), [Deploying](/guides/deploying/), [Testing](/guides/testing/), [Migrating from React](/guides/migrating-from-react/).
- **API Reference:** every subpath export, from [jact](/api/jact/) and [jqueasy](/api/jqueasy/) to the [CLI](/api/cli/) and [config options](/api/config/).
- **Reference:** [Rules](/reference/rules/), [Doing the Opposite](/reference/opposite/), [Benchmarks](/reference/benchmarks/), [FAQ](/reference/faq/), [Contributing](/reference/contributing/), [Changelog](/reference/changelog/), [Please Use Literally Any Other Framework](/reference/alternatives/).

## About These Docs

Built with Lastro as a client-side-only static export and hosted on GitHub Pages, which is a kinder host than Lastro deserves. Source: [github.com/maxwellcohen/lastro](https://github.com/maxwellcohen/lastro).
