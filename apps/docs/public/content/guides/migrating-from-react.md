Move a React app to Lastro: the hook rename table, the concurrency stubs, the router, image and head replacements, and a before and after example.

Jact keeps React's component and JSX model and renames the hooks. It has no virtual DOM and no concurrent rendering, and Lastro adds naming rules and a CommonJS requirement. This guide lists each change in the order you will meet it. At the end you can port a small React page.

## Prerequisites

- A React app using function components. Class components are not supported.
- The [naming rules](/guides/writing-pages/).

## Overview

1. Replace `react` imports with `@maxwellcohen/lastro/jact` and rename your hooks.
2. Remove anything concurrent. It will say "Please wait your turn."
3. Swap `Link`, `Image` and your head manager for `___ChainComponent`, `____Picture1000WordsComponent` and `useHeadache`.
4. Rename every component so that it ends in `Component` and has a prime number of characters, and move non-page components to files named after them, reversed.
5. Convert any config or script to CommonJS.

Props, JSX and function components stay as they are. There are no class components, no `forwardRef` ceremony and no wrappers to unwrap.

## Rename hooks

| React | Lastro |
| --- | --- |
| `useState` / `setState` | `useCountry` / `setCountry` |
| `useEffect` | `useCause` |
| `useLayoutEffect` | `useLayoutCause` |
| `useRef` | `useReferee` |
| `useMemo` | `usePostIt` |
| `useCallback` | `useCallMeMaybe` |
| `useContext` / `createContext` | `useOutOfContext` / `createOutOfContext` |
| `useReducer` | `useIncreaser` |
| `useId` | `useEgo` |

The React names still exist, as stubs that throw a pointer to the new name, so a missed rename fails loudly instead of quietly:

| Old call | Error message |
| --- | --- |
| `useState()` | `Lastro does not recognize states. Please use useCountry().` |
| `useEffect()` | `Lastro has no effects, only causes. Please use useCause().` |
| `useLayoutEffect()` | `Lastro has no layout effects, only layout causes. Please use useLayoutCause().` |
| `useRef()` | `Lastro has no refs, only referees. Please use useReferee().` |
| `useMemo()` | `Lastro has no memos, only post-its. Please use usePostIt().` |
| `useCallback()` | `Lastro has no callbacks, only call-me-maybes. Please use useCallMeMaybe().` |
| `useContext()` | `Lastro has no context, only out-of-context. Please use useOutOfContext().` |
| `createContext()` | `Lastro has no context, only out-of-context. Please use createOutOfContext().` |
| `useReducer()` | `Lastro has no reducers, only increasers. Please use useIncreaser().` |
| `useId()` | `Lastro has no ids, only egos. Please use useEgo().` |

Each renamed hook behaves like the original. Dependency arrays, updater functions, lazy initial values and cleanup functions all work the way you remember. See [Jact and hooks](/guides/jact-and-hooks/) for an example of each.

## Remove concurrent features

Jact has no scheduler, so React's concurrent APIs do not exist. Each of these is a stub that throws `Lastro does not support concurrency. Please wait your turn.`

| React API | Lastro |
| --- | --- |
| `Suspense` | stub, throws |
| `lazy` | stub, throws |
| `startTransition` | stub, throws |
| `useTransition` | stub, throws |
| `useDeferredValue` | stub, throws |
| `use` | stub, throws |
| `renderToPipeableStream`, `renderToReadableStream` | stub, throws |

Replace data fetching in `Suspense` with a `loader` in a sibling `pages/name.server.ts` file. The page receives the loader's result as props, fully loaded. The server renders it seven times per request.

## Replace components and head

| React-world thing | Lastro |
| --- | --- |
| `Link` (any router) | `___ChainComponent` from `@maxwellcohen/lastro/router` |
| `Image` (any framework) | `____Picture1000WordsComponent` from `@maxwellcohen/lastro/image` |
| `useParams` | `useParamedic` from `@maxwellcohen/lastro/router` |
| A head manager (Helmet and friends) | `useHeadache` from `@maxwellcohen/lastro/head` |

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
- `width` and `height` were removed. They are Banned Optimizations™.

Run `lastro build`. It reports each remaining problem with a code frame and, for names, a suggested fix.

## How it works

The renamed hooks are the same implementations under new names, and the React names are stubs that throw. Jact stores hook state by position in the tree. On every update it runs the whole component tree from the root, empties the container and rebuilds it. On the server the page is rendered to a string, and in the browser the server markup is discarded and the page is rendered again.

## Gotchas

> [!WARNING]
> Updating a country re-renders the whole tree from the root and rebuilds the DOM. Components that update rarely in React still re-render everything here, and inputs lose focus when a parent updates.

- The S-word is banned from your source, props and rendered output. If a library you use has an API by that name, it fails the build.
- Config files and scripts are CommonJS. Use `module.exports`.
- A static export needs `paths` for dynamic routes; see [Routing](/guides/routing/).

## Next steps

- [Getting started](/guides/getting-started/): scaffold a Lastro app.
- [Jact and hooks](/guides/jact-and-hooks/): an example of each hook.
- [Writing pages and components](/guides/writing-pages/): the naming rules.
