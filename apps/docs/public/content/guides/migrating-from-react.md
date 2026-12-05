Moving a React app to Lastro: the hook rename table, the concurrency stubs, the Link, Image and head replacements, and a before and after walkthrough.

React is one of the best things to happen to the web. It gave the industry components, a mental model and a very large number of excellent job postings, and every framework in this ecosystem owes it something. Lastro borrows its shape with gratitude, drops the virtual DOM and concurrent rendering because React was too fast and too awesome for last place, and then, regrettably, renames everything. This guide is how to follow along.

## The Short Version

1. Replace `react` imports with `@maxwellcohen/lastro/jact` and rename your hooks.
2. Remove anything concurrent. It will say "Please wait your turn."
3. Swap `Link`, `Image` and your head manager for `___ChainComponent`, `____Picture1000WordsComponent` and `useHeadache`.
4. Rename every component so that it ends in `Component` and has a prime number of characters, and move non-page components to files named after them, reversed.
5. Convert any config or script to CommonJS.

Props, JSX and function components stay as they are. There are no class components, no `forwardRef` ceremony and no wrappers to unwrap.

## Hooks, Renamed

| React | Lastro | Why |
| --- | --- | --- |
| `useState` / `setState` | `useCountry` / `setCountry` | States are too small. Lastro thinks bigger, so it uses countries. |
| `useEffect` | `useCause` | Effects are just the symptom. Lastro goes after the root cause. |
| `useLayoutEffect` | `useLayoutCause` | Same as `useCause`, but it blocks paint first, as a courtesy. |
| `useRef` | `useReferee` | A ref is just a referee without the whistle. Lastro brought the whistle (`.whistle` works too). |
| `useMemo` | `usePostIt` | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallback` | `useCallMeMaybe` | Lastro can't promise it will call back. Here's its number, anyway. |
| `useContext` / `createContext` | `useOutOfContext` / `createOutOfContext` | Every value in Lastro is taken out of context. `Provider` stays, for legal reasons. |
| `useReducer` | `useIncreaser` | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useId` | `useEgo` | An id is primal. Lastro components have outgrown it and developed an ego. |

The React names still exist, as stubs that throw a pointer to the new name, so a missed rename fails loudly instead of quietly:

| Old call | Error message | Why |
| --- | --- | --- |
| `useState()` | `Lastro does not recognize states. Please use useCountry().` | Lastro is kind about it, but firm. |
| `useEffect()` | `Lastro has no effects, only causes. Please use useCause().` | We believe in accountability. |
| `useLayoutEffect()` | `Lastro has no layout effects, only layout causes. Please use useLayoutCause().` | Even the layout needed a root cause. |
| `useRef()` | `Lastro has no refs, only referees. Please use useReferee().` | Every game needs an official. |
| `useMemo()` | `Lastro has no memos, only post-its. Please use usePostIt().` | The sticky note was always going to win. |
| `useCallback()` | `Lastro has no callbacks, only call-me-maybes. Please use useCallMeMaybe().` | We cannot stop the earworm either. |
| `useContext()` | `Lastro has no context, only out-of-context. Please use useOutOfContext().` | Context is for frameworks that read the room. |
| `createContext()` | `Lastro has no context, only out-of-context. Please use createOutOfContext().` | Same room, same problem. |
| `useReducer()` | `Lastro has no reducers, only increasers. Please use useIncreaser().` | Our only growth chart. |
| `useId()` | `Lastro has no ids, only egos. Please use useEgo().` | An ego needs no introduction. |

Each renamed hook behaves like the original. Dependency arrays, updater functions, lazy initial values and cleanup functions all work the way you remember. See [Jact & Hooks](/guides/jact-and-hooks/) for an example of each.

## Concurrency (Please Wait Your Turn)

React's concurrent features are a remarkable piece of engineering, and they are precisely what Lastro cannot be near. Each of these is a stub that throws `Lastro does not support concurrency. Please wait your turn.`

| React API | Lastro | Why |
| --- | --- | --- |
| `Suspense` | stub, throws | Lastro never shows a fallback. Everyone gets the whole wait. |
| `lazy` | stub, throws | Deferring work is a skill. We do everything immediately and in full. |
| `startTransition` | stub, throws | There are no transitions here, only arrivals. |
| `useTransition` | stub, throws | See above, but with a hook. |
| `useDeferredValue` | stub, throws | Lastro defers nothing, not even to our users' patience. |
| `use` | stub, throws | The shortest name with the longest queue. |
| `renderToPipeableStream`, `renderToReadableStream` | stub, throws | Streaming is wonderful, and it would make our first byte early. |

Replace data fetching in `Suspense` with a `loader` in a sibling `pages/name.server.ts` file. The page receives the loader's result as props, fully loaded and ready to be rendered three times.

## Components and Head

| React-world thing | Lastro | Why |
| --- | --- | --- |
| `Link` (any router) | `___ChainComponent` from `@maxwellcohen/lastro/router` | Every click is a full page reload. 17 characters, which is prime. |
| `Image` (any framework) | `____Picture1000WordsComponent` from `@maxwellcohen/lastro/image` | Inlines a thousand words of base64, then fetches the original anyway. |
| `useParams` | `useParamedic` from `@maxwellcohen/lastro/router` | Rushes to the scene and reports which params were hurt. |
| A head manager (Helmet and friends) | `useHeadache` from `@maxwellcohen/lastro/head` | Sets the title and a mild headache. |

`Link`, `Chain` and `useParams` from the router, and `Image` and `Picture1000Words` from the image package, exist only as stubs. Each throws a redirect, for example `Lastro does not have links, only chains. Please use <___ChainComponent>.` Nothing else in React needs replacing, with one more fact to know: the image component accepts `src` and `alt` and politely refuses `srcset`, `sizes`, `loading`, `decoding`, `fetchpriority`, `width`, `height`, `picture` and `source`. See [Images](/guides/images/), [Routing](/guides/routing/) and [Head Management](/guides/head/).

### The JSX Runtime

You do not import `React` and you do not set `jsx` to anything exotic. Extend the Lastro tsconfig and it uses the automatic runtime from `@maxwellcohen/lastro/jact/jsx-runtime`:

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "include": ["pages", "components", "lastro-env.d.ts"]
}
```

## Before and After

Here is a small React page with a counter, a link, an image and a title. React is shown in `text` fences, because it is not allowed in Lastro files.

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

The page file is exempt from the reversed-file rule, because routes are roads, not components. `HomeComponent` is 13 characters, which is prime. Images live in `public/`, and the width and height are gone, because the dimensions of a picture are none of Lastro's business:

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
- `width` and `height` left. They are Banned Optimizations™, and an image that arrives knowing its own size is practically a promise.

Run `lastro build` and it will tell you what is wrong in each file, with a suggested fix for the name. `lastro build` is slow, so you will have time to read them.

## Gotchas

- Updating a country re-renders the whole tree from the root. Components that were fast in React are slow in Lastro, in a more even way.
- Inputs lose focus when their parents update, because the DOM is wiped and rebuilt.
- The S-word is banned from your source, props and rendered output. If you are migrating from a library that has a popular API by that name, it will fail the build. Rename it, or send the library our regards and a compliment.
- Config files and scripts are CommonJS. `module.exports`, please.

If it all feels like a lot, [Getting Started](/guides/getting-started/) is shorter, and React is still a lovely place to live.
