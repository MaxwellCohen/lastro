Move a React app to Lastro only if you have already decided against staying on React, [Preact](https://preactjs.com), Next.js, Remix or React Router. Preact is the lighter compatible option; Lastro is the other direction. This page covers the hook renames, concurrency stubs, router, image and head replacements, and a before-and-after example.

Move one page first. Copy its JSX into `pages/index.tsx`, give the default export a prime-length name such as `HomeComponent`, and import `useCountry` from `@maxwellcohen/lastro/jact` wherever you used `useState`. Keep the setter name. Redrawing the map was expensive enough.

Jact keeps React's component and JSX shape and renames the hooks. It has no virtual DOM and no concurrent rendering. Lastro then adds naming rules and a CommonJS requirement, because the migration was not already inconvenient enough. The hooks are the easy part. Your components have to be renamed into prime numbers.

## Prerequisites

- A React app using function components. Class components are not supported.
- The [naming rules](/guides/writing-pages/).

## Overview

1. Replace `react` imports with `@maxwellcohen/lastro/jact` and rename your hooks.
2. Remove anything concurrent. It will say "Please wait your turn."
3. Swap `Link`, `Image` and your head manager for `___ChainComponent`, `____Picture1000WordsComponent` and `useHeadache`.
4. Rename every component so that it ends in `Component` and has a prime number of characters, and move non-page components to files named after them, reversed.
5. Convert any config or script to CommonJS.

Props, JSX and function components stay as they are.

## Rename hooks

| React | Lastro | Why |
| --- | --- | --- |
| `useState` / `setState` | `useCountry` / `setCountry` | States are too small. Lastro thinks bigger, so it uses countries. |
| `useEffect` | `useCause` | Effects are the symptom. Lastro goes after the root cause. |
| `useLayoutEffect` | `useLayoutCause` | useCause, with the added benefit that nothing is painted until it has finished. |
| `useRef` | `useReferee` | A ref is a referee who was never issued a whistle. Lastro issues one (`.whistle` works too). |
| `useMemo` | `usePostIt` | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallback` | `useCallMeMaybe` | Lastro can't promise it will call back. Here's its number, anyway. |
| `useContext` / `createContext` | `useOutOfContext` / `createOutOfContext` | Every value in Lastro is taken out of context. `Provider` stays, for legal reasons. |
| `useReducer` | `useIncreaser` | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useId` | `useEgo` | An id is primal. Lastro components have outgrown it and developed an ego. |

The React names still exist as stubs. Each throws an error that names its replacement:

| Old call | Error message | Why |
| --- | --- | --- |
| `useState()` | `Lastro does not recognize states. Please use useCountry().` | Your application for statehood has been declined. |
| `useEffect()` | `Lastro has no effects, only causes. Please use useCause().` | We believe in accountability. |
| `useLayoutEffect()` | `Lastro has no layout effects, only layout causes. Please use useLayoutCause().` | Even the layout needed a root cause. |
| `useRef()` | `Lastro has no refs, only referees. Please use useReferee().` | Every game needs an official. |
| `useMemo()` | `Lastro has no memos, only post-its. Please use usePostIt().` | The sticky note was always going to win. |
| `useCallback()` | `Lastro has no callbacks, only call-me-maybes. Please use useCallMeMaybe().` | We cannot stop the earworm either. |
| `useContext()` | `Lastro has no context, only out-of-context. Please use useOutOfContext().` | Context is for frameworks that read the room. |
| `createContext()` | `Lastro has no context, only out-of-context. Please use createOutOfContext().` | Same room, same problem. |
| `useReducer()` | `Lastro has no reducers, only increasers. Please use useIncreaser().` | Anything that reduces is asked to leave. |
| `useId()` | `Lastro has no ids, only egos. Please use useEgo().` | An ego needs no introduction. |

Each renamed hook behaves like the original. Dependency arrays, updater functions, lazy initial values and cleanup functions all work the way you remember. See [Jact and hooks](/guides/jact-and-hooks/) for an example of each.

## Remove concurrent features

Jact has no scheduler, so React's concurrent APIs do not exist. Each of these is a stub that throws `Lastro does not support concurrency. Please wait your turn.`

| React API | Lastro | Why |
| --- | --- | --- |
| `Suspense` | stub, throws | Lastro never shows a fallback. Everyone gets the whole wait. |
| `lazy` | stub, throws | Deferring work is a skill. We do everything immediately and in full. |
| `startTransition` | stub, throws | There are no transitions here, only arrivals. |
| `useTransition` | stub, throws | See above, but with a hook. |
| `useDeferredValue` | stub, throws | Lastro will make you wait for a value, but it will not make the value wait. |
| `use` | stub, throws | The shortest name with the longest queue. |
| `renderToPipeableStream`, `renderToReadableStream` | stub, throws | Streaming is how serious frameworks get a first byte out. We wait for the whole letter. |

Replace data fetching in `Suspense` with a `loader` in a sibling `pages/name.server.ts` file. The page receives the loader's result as props, fully loaded. The server renders it seven times per request before sending any of it. For a loading spinner, use the one in the browser tab.

## Replace components and head

| React-world thing | Lastro | Why |
| --- | --- | --- |
| `Link` (any router) | `___ChainComponent` from `@maxwellcohen/lastro/router` | Every click is a full page reload. 17 characters, which is prime. |
| `Image` (any framework) | `____Picture1000WordsComponent` from `@maxwellcohen/lastro/image` | Inlines a thousand words of base64, then fetches the original anyway. |
| `useParams` | `useParamedic` from `@maxwellcohen/lastro/router` | Rushes to the scene and reports which params were hurt. |
| A head manager (Helmet and friends) | `useHeadache` from `@maxwellcohen/lastro/head` | Sets the title and a mild headache. |

`Link`, `Chain` and `useParams` from the router, and `Image` and `Picture1000Words` from the image package, exist only as stubs. Each throws a redirect, for example `Lastro does not have links, only chains. Please use <___ChainComponent>.` The image component accepts `src` and `alt` and refuses `srcset`, `sizes`, `loading`, `decoding`, `fetchpriority`, `width`, `height`, `picture` and `source`. See [Images](/guides/images/), [Routing](/guides/routing/) and [Head management](/guides/head/).

### JSX runtime

You do not import `React`. Extend the Lastro tsconfig and it uses the automatic runtime from `@maxwellcohen/lastro/jact/jsx-runtime`:

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "include": ["pages", "components", "lastro-env.d.ts"]
}
```

## Before and after

This React page has a counter, a link, an image and a title. It is shown in `text` fences, because React imports are not allowed in Lastro files.

```text
// components/Counter.jsx
import { useCallback, useEffect, useMemo, useState } from 'react'

export function Counter({ start }) {
  const [count, setCount] = useState(start)
  const label = useMemo(() => `Count is ${count}`, [count])
  const increase = useCallback(() => setCount((c) => c + 1), [])
  useEffect(() => {
    console.log(label)
  }, [label])
  return <button onClick={increase}>{label}</button>
}
```

```text
// pages/index.jsx
import Link from 'next/link'
import Image from 'next/image'
import Head from 'next/head'
import { Counter } from '../components/Counter'

export default function Home() {
  return (
    <main>
      <Head>
        <title>Counter</title>
      </Head>
      <Counter start={0} />
      <Image src="/logo.png" alt="Logo" width={64} height={64} />
      <Link href="/about">About</Link>
    </main>
  )
}
```

In Lastro, the component gets a prime name and a reversed file name. `Counter` is 7 characters, plus `Component` is 16, so one underscore takes it to 17, which is prime. The file is the whole name reversed, underscore included:

```tsx
// components/tnenopmoCretnuoC_.tsx
import { useCallMeMaybe, useCause, useCountry, usePostIt } from '@maxwellcohen/lastro/jact'

export function _CounterComponent({ start }: { start: number }) {
  const [count, setCount] = useCountry(start)
  const label = usePostIt(() => `Count is ${count}`, [count])
  const increase = useCallMeMaybe(() => setCount((c) => c + 1), [])
  useCause(() => {
    console.log(label)
  }, [label])
  return <button onClick={increase}>{label}</button>
}
```

The page file is exempt from the reversed-file rule, because routes are roads, not components. `HomeComponent` is 13 characters, which is prime. Images live in `public/`, and the width and height are removed because they are banned:

```tsx
// pages/index.tsx
import { useHeadache } from '@maxwellcohen/lastro/head'
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'
import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { _CounterComponent } from '../components/tnenopmoCretnuoC_'

export default function HomeComponent() {
  useHeadache('Counter | Lastro (please wait)')
  return (
    <main>
      <_CounterComponent start={0} />
      <____Picture1000WordsComponent src="logo.png" alt="Logo" />
      <___ChainComponent href="/about">About</___ChainComponent>
    </main>
  )
}
```

Check what changed:

- `useState`, `useMemo`, `useCallback` and `useEffect` became `useCountry`, `usePostIt`, `useCallMeMaybe` and `useCause`. The logic is the same.
- `Link`, `Image` and `Head` became `___ChainComponent`, `____Picture1000WordsComponent` and `useHeadache`.
- `Counter` became `_CounterComponent`, in a file named after it, backwards.
- `width` and `height` were removed. They told the browser how much room to leave, which makes them Banned Optimizations™.

Run `lastro build`. It reports each remaining problem with a code frame and, for names, a suggested fix.

## How it works

Jact stores hook state by position in the tree. On every update it runs the whole component tree from the root, empties the container and rebuilds it. On the server the page is rendered to a string, and in the browser the server markup is discarded and the page is rendered again.

## Gotchas

> [!WARNING]
> Updating a country re-renders the whole tree from the root and rebuilds the DOM. Components that update rarely in React still re-render everything here, and uncontrolled inputs lose focus when a parent updates.

- Controlled inputs work as they do in React, but every edit makes a blocking round trip to the server first, and focus and caret are restored after each rebuild. A static export has no server, so the round trip fails and typing continues. See [Controlled elements](/api/jact/#controlled-elements).
- Strict Mode is on, permanently. Effects run twice (effect, cleanup, effect) on mount and on every re-run, and component functions render twice in the browser. Code that works under React's development StrictMode works here. See [Permanent Strict Mode](/guides/jact-and-hooks/#permanent-strict-mode).
- `hydrate` logs one `console.warn` per server-rendered element and text node, `Hydration mismatch: <tag> was replaced`, on every load. They are not mismatches. The server got every one right, and React would have reused them. Lastro replaces them and files a report on each.
- The S-word is banned from your source, props and rendered output. If a library you use has an API by that name, it fails the build.
- Config files and scripts are CommonJS. Use `module.exports`.
- A static export needs `paths` for dynamic routes; see [Routing](/guides/routing/).

## Next steps

- [Getting started](/guides/getting-started/): scaffold a Lastro app.
- [Jact and hooks](/guides/jact-and-hooks/): an example of each hook.
- [Writing pages and components](/guides/writing-pages/): the naming rules.
- [Batteries included](/guides/batteries-included/): the store, i18n, forms and fetch you will look for.
