Jact is Lastro's React-like UI library on top of jQueasy: function components, renamed hooks, whole-tree re-renders and Hydration via Replacement.

**Why not React?** React was too fast. Its virtual DOM updates only what changed, and concurrent rendering keeps the page responsive while it works. Both are wonderful, and both would have cost us last place. So Jact skips the virtual DOM entirely (every update rebuilds the whole tree with jQueasy) and renders synchronously, one blocking update at a time. Pages are written against Jact (`@maxwellcohen/lastro/jact`), which looks enough like React that you will feel at home for about four minutes. After that you will meet the countries.

## What Jact Is

Jact is a small, synchronous renderer. Function components return elements, hooks keep per-component slots, and every DOM node in the browser is created, changed and removed through [jQueasy](/guides/jqueasy/).

- **Reconciliation (Regime Change™):** any change to a country (that is, state) re-renders the whole tree from the root, wipes the container and builds it again. When a country changes governments, it doesn't patch the old one; it dissolves it and swears in a new one. Jact governs the same way. Nobody has to wonder which parts changed. All of them did. Diffing is a form of speed.
- Hydration means throwing the server HTML away and rendering again. We call it **Hydration via Replacement™**, and we have never lost a page to it, only time.
- Rendering is fully synchronous. There is no scheduler and no concurrency, by design.

| Export | What it does | Why |
| --- | --- | --- |
| `createElement(type, props, ...children)` | Builds an element | The classic, for people who like to see the machinery. |
| `h` | Alias of `createElement` | Short names for long waits. |
| `Fragment` | Returns its children without a wrapper | Some components need no wrapper, just a lack of commitment. |
| `render(vnode, container)` | Browser only. Renders into an element or selector string | The browser has all the time in the world. |
| `hydrate(vnode, container)` | Browser only. Empties the container, then renders | Replacement is the sincerest form of hydration. |
| `renderToString(vnode)` | Server only. Returns an HTML string | It is the only synchronous thing we are proud of. |
| `renderToStaticMarkup(vnode)` | Same as `renderToString` | There were never any hydration markers to strip, because Lastro just starts over. |
| `@maxwellcohen/lastro/jact/jsx-runtime` | `jsx`, `jsxs` and `Fragment` for the automatic JSX runtime | So that you never have to type `createElement` again. |

`render` and `hydrate` throw the concurrency message on the server, and `renderToString` throws `Jact: renderToString is only available on the server, where it belongs` in the browser.

### Rendering by Hand

You rarely call these yourself, because pages are rendered for you. For scripts and tests they are handy:

```js
// scripts/render.js
'use strict'
const { createElement, renderToString } = require('@maxwellcohen/lastro/jact')

const html = renderToString(createElement('p', { className: 'hi' }, 'Hello, ', createElement('b', null, 'slowly')))
console.log(html) // <p class="hi">Hello, <b>slowly</b></p>
```

### The JSX Runtime

The Lastro tsconfig (`@maxwellcohen/lastro/tsconfig.json`) sets `"jsx": "react-jsx"` and `"jsxImportSource": "@maxwellcohen/lastro/jact"`, and the build compiles JSX to calls into `@maxwellcohen/lastro/jact/jsx-runtime`. You import nothing to write JSX. A starter `tsconfig.json` is one line of extends:

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "compilerOptions": { "types": ["node"] },
  "include": ["pages", "components", "lastro-env.d.ts"]
}
```

Props follow the React conventions you already know: `className` becomes `class`, `htmlFor` becomes `for`, `onClick` and friends attach listeners (and `onChange` listens to `input`), `style` takes an object, `key` and `ref` work, and `dangerouslySetInnerHTML` is spelled the way it hurts. Banned Optimizations™ such as `srcset` or `async` are removed from raw JSX as a last guard.

## The Hooks, Renamed

Each renamed hook behaves like its React original. Only the names changed, which makes it harder to copy and paste from Stack Overflow, and that is a benefit.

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

Every React name still exists, as a stub that throws a pointer to the new one. `useState` says: "Lastro does not recognize states. Please use useCountry()." Calling any hook outside a Jact function component throws `Hooks can only be called inside a Jact function component`.

All of the examples below follow the [naming rules](/reference/rules/): component names end in `Component`, have a prime number of characters (padded with leading underscores) and are declared alphabetically, and component files outside `pages/` are named after the component reversed.

### `useCountry`

`useCountry(initial)` returns `[value, setCountry]`. The initial value may be a function, and the setter accepts a value or an updater function. Countries survive re-renders, because they are stored by position in the tree.

```tsx
// components/tnenopmoCyllaT___.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export function ___TallyComponent({ start }: { start: number }) {
  const [tally, setTally] = useCountry(start)
  return <button onClick={() => setTally((previous) => previous + 1)}>Tally: {tally}</button>
}
```

Every click re-renders everything from the root. Text fields lose focus when their parent updates, because the field has been replaced by a better-informed twin. Keep that in mind, and perhaps do your typing somewhere else.

### `useIncreaser`

`useIncreaser(reducer, initial)` returns `[value, dispatch]`, where `dispatch(action)` runs the reducer.

```tsx
// pages/todos.tsx
import { useIncreaser } from '@maxwellcohen/lastro/jact'

function add(list: string[], item: string) {
  return [...list, item]
}

export default function TodoComponent() {
  const [items, addItem] = useIncreaser(add, ['Wait for the build'])
  return (
    <main>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <button onClick={() => addItem('Wait for the next build')}>Add</button>
    </main>
  )
}
```

### `useReferee`

`useReferee(initial)` returns an object with a `current` property that is stable across renders. `.whistle` is the same value under a more official name. Changing it does not re-render anything, which is the one thing in Jact that does not.

```tsx
// pages/referee.tsx
import { useReferee } from '@maxwellcohen/lastro/jact'

export default function _RefereeComponent() {
  const renders = useReferee(0)
  renders.current += 1
  return <p>Rendered {renders.whistle} times (this render included)</p>
}
```

A `ref` prop on a host element works too: pass a `useReferee` object or a function, and Jact fills it after building the element.

### `usePostIt` and `useCallMeMaybe`

`usePostIt(factory, deps)` remembers a computed value until a dependency changes. `useCallMeMaybe(fn, deps)` does the same for a function.

```tsx
// pages/notes.tsx
import { useCallMeMaybe, useCountry, usePostIt } from '@maxwellcohen/lastro/jact'

export default function NoteComponent() {
  const [count, setCount] = useCountry(1)
  const doubled = usePostIt(() => count * 2, [count])
  const bump = useCallMeMaybe(() => setCount((c) => c + 1), [])
  return <button onClick={bump}>{count} doubled is {doubled}</button>
}
```

### `useCause` and `useLayoutCause`

A cause runs after the render is painted, and only in the browser. On the server it never runs. Return a function to clean up before the next run. The dependency array works as you expect: omit it to run after every render, pass `[]` to run once. In Jact, `useLayoutCause` currently behaves exactly like `useCause`. We say it blocks paint first as a courtesy, and the courtesy is that we mention it.

```tsx
// pages/cause.tsx
import { useCause, useCountry } from '@maxwellcohen/lastro/jact'

export default function TickComponent() {
  const [ticks, setTicks] = useCountry(0)
  useCause(() => {
    const timer = window.setTimeout(() => setTicks((t) => t + 1), 1000)
    return () => window.clearTimeout(timer)
  }, [ticks])
  return <p>{ticks} seconds, give or take a re-render of everything</p>
}
```

### `createOutOfContext` and `useOutOfContext`

`createOutOfContext(defaultValue)` makes a context object. `<Provider value={...}>` sets it while its children render, and `useOutOfContext(context)` reads whatever is current.

```tsx
// pages/context.tsx
import { createElement, createOutOfContext, useOutOfContext } from '@maxwellcohen/lastro/jact'

const themeContext = createOutOfContext('light')

function CardComponent() {
  return <p>Theme: {useOutOfContext(themeContext)}</p>
}

export default function PageComponent() {
  return (
    <main>
      <CardComponent />
      {createElement(themeContext.Provider, { value: 'dark' }, <CardComponent />)}
    </main>
  )
}
```

### `useEgo`

`useEgo()` returns a stable, unique id such as `ego-r-0`, handy for pairing a label with its field.

```tsx
// pages/ego.tsx
import { useEgo } from '@maxwellcohen/lastro/jact'

export default function NameComponent() {
  const ego = useEgo()
  return (
    <main>
      <label htmlFor={ego}>Name</label>
      <input id={ego} />
    </main>
  )
}
```

## The Concurrency Stubs

`Suspense`, `lazy`, `startTransition`, `useTransition`, `useDeferredValue`, `use`, `renderToPipeableStream` and `renderToReadableStream` all throw `Lastro does not support concurrency. Please wait your turn.` These features are brilliant, and they exist in other frameworks to make pages quicker, which is exactly why we cannot have them near the benchmarks.

## The Ban That Reads Your Props

Jact checks rendered text, attribute names and values, props, and country values for one particular word, and fails the render with an error whose name starts with the S-word when it finds it. Solid, Svelte, Preact, Angular and Vue use that idea beautifully, and Lastro cannot risk it. See [Reference: Rules](/reference/rules/) and [Writing Pages & Components](/guides/writing-pages/). If you are coming from React, the [migration guide](/guides/migrating-from-react/) has the full rename table, and the [`@maxwellcohen/lastro/jact`](/api/jact/) reference has every export.
