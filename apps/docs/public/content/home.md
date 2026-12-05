> [!WARNING]
> **Never use this framework.**

Lastro is a real, working SSR + CSR meta-framework that is deliberately engineered to place last on every benchmark. It renders correct pages, navigates between them and passes benchmark validation. It just does so as slowly and as heavily as it responsibly can. This is a parody, and also a fully functioning piece of software.

## Installation

Lastro ships as a single npm package and requires Node `>=26.13.0`.

```bash
npm install @maxwellcohen/lastro
```

Or scaffold a new app:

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

The full walkthrough is in [Getting Started](/guides/getting-started/).

## Core Concepts

| Concept | What it is | Learn more |
| --- | --- | --- |
| Jact | The React-like UI library. Hooks are renamed: `useCountry`, `useCause`, `useReferee` and friends. | [Jact & Hooks](/guides/jact-and-hooks/) |
| jQueasy | The jQuery-shaped DOM library Jact renders through. | [jQueasy](/guides/jqueasy/) |
| Routing | File-based routes and `___ChainComponent` links, which do full page loads. | [Routing](/guides/routing/) |
| Images | `____Picture1000WordsComponent` always serves the original file. | [Images](/guides/images/) |
| Head | `useHeadache` sets the page title and description. | [Head Management](/guides/head/) |
| Rendering | SSR by default, or a static client-only export with `lastro build --csr`. | [Configuration](/guides/configuration/) |
| Rules | Naming Conventions™, Banned Optimizations™, the S-word ban and the host guard. | [Rules](/reference/rules/) |

## Next Steps

- **Guides:** [Getting Started](/guides/getting-started/), [Writing Pages & Components](/guides/writing-pages/), [Configuration](/guides/configuration/), [Deploying](/guides/deploying/), [Testing](/guides/testing/), [Migrating from React](/guides/migrating-from-react/).
- **API Reference:** every subpath export, from [jact](/api/jact/) and [jqueasy](/api/jqueasy/) to the [CLI](/api/cli/) and [config options](/api/config/).
- **Reference:** [Rules](/reference/rules/), [Doing the Opposite](/reference/opposite/), [Benchmarks](/reference/benchmarks/), [FAQ](/reference/faq/), [Contributing](/reference/contributing/), [Changelog](/reference/changelog/), [Please Use Literally Any Other Framework](/reference/alternatives/).

## About These Docs

This site is built with Lastro as a client-side-only static export and hosted on GitHub Pages. Source: [github.com/maxwellcohen/lastro](https://github.com/maxwellcohen/lastro).
