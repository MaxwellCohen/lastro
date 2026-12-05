> [!WARNING]
> **Never use this framework.**

Lastro is a real, working SSR + CSR meta-framework that is deliberately engineered to place last on every benchmark. Last place, guaranteed. Ships zero speed by default.

## What Is Lastro?

Lastro is a real, working SSR + CSR meta-framework that is deliberately engineered to place last on every benchmark. It renders correct pages, navigates between them and passes benchmark validation. It just does so as slowly and as heavily as it responsibly can. This is a parody, and also a fully functioning piece of software.

Every framework on the [e18e framework tracker](https://github.com/e18e/framework-tracker) is a lovely piece of engineering. Lastro is the lantern at the back of the parade, and it intends to stay there. We are slow, not wrong. We have a reputation.

## Why Would Anyone Do This?

Because other frameworks are too nice to you. They let you name components whatever you want, split your bundles, prefetch your links and ship the smallest possible page. Lastro corrects this oversight, and it does so with great thoroughness. There is a `thoroughness` option, and it accepts `'maximum'`. We looked for a lower setting and could not find one.

It is also, quietly, a love letter to the people who make the web fast. Everything Lastro does is the exact opposite of their advice, so reading [Doing the Opposite](/reference/opposite/) alongside [e18e.dev](https://e18e.dev) is a free education in what to do.

## What You Get (Whether You Asked or Not)

- **210 direct dependencies**, many pinned at two or more major versions, including `left-pad`, which is load-bearing.
- **Jact**, a React-like library with hooks renamed for your benefit: `useCountry`, `useCause`, `useHeadache` and friends.
- **jQueasy**, a jQuery-shaped library that keeps the shape and drops the speed. We adore jQuery, and could not risk that much awesome near our benchmarks.
- **Hydration via Replacement™**: the server HTML is thrown away and built again, to be safe.
- **Lastro Naming Conventions™**: every component ends in `Component`, has a prime number of characters and lives in a file named backwards.
- **Banned Optimizations™**: `srcset`, `loading="lazy"`, `preload`, `prefetch` and their relatives all throw.
- **A build that never caches**, a dev server that runs the full production build first, and a Node requirement of `>=26.13.0`.
- **No hosting adapters**, because Vercel, Cloudflare and Netlify are too good at deploying things.
- **The S-word is banned.** This page cannot print it. It would break, which is rather the point. See [Rules](/reference/rules/).

## Quick Start (Relatively Speaking)

```bash
npx @maxwellcohen/lastro create my-app
cd my-app
lastro build   # slow (alias: dawdle)
lastro start   # slower (alias: amble)
```

Then write your first page. Lastro is happy to compile this one:

```tsx
// pages/index.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export default function HomeComponent() {
  const [visits, setVisits] = useCountry(0)
  return <button onClick={() => setVisits(visits + 1)}>Visits: {visits}</button>
}
```

Every click re-renders the whole tree from the root. Congratulations, it is working. The full walkthrough lives in [Getting Started](/guides/getting-started/).

## Where to Go Next

- **[Guides](/guides/getting-started/)**: start with [Getting Started](/guides/getting-started/), then [Writing Pages & Components](/guides/writing-pages/), [Jact & Hooks](/guides/jact-and-hooks/), [jQueasy](/guides/jqueasy/), [Routing](/guides/routing/), [Images](/guides/images/), [Head Management](/guides/head/), [Configuration](/guides/configuration/), [Deploying](/guides/deploying/), [Testing](/guides/testing/) and [Migrating from React](/guides/migrating-from-react/).
- **[API Reference](/api/jact/)**: every subpath export, from [jact](/api/jact/) and [jqueasy](/api/jqueasy/) to the [CLI](/api/cli/), the [config options](/api/config/) and the [internals](/api/internals/).
- **[Reference](/reference/rules/)**: the [Rules](/reference/rules/), [Doing the Opposite](/reference/opposite/), the [Benchmarks Hall of Fame](/reference/benchmarks/), the [FAQ](/reference/faq/), [Contributing (Bots Only)](/reference/contributing/), the [Changelog](/reference/changelog/) and [Please Use Literally Any Other Framework](/reference/alternatives/).

## About These Docs

Server rendering was too fast for documentation. So this site is client-side rendered only: the page you are reading was assembled in your browser, after a wait we consider part of the product. It is hosted on GitHub Pages, which is humble enough to host us, and which Lastro's host guard is polite enough to allow.

The source lives at [github.com/maxwellcohen/lastro](https://github.com/maxwellcohen/lastro). Humans may star it and suffer in silence.
