Jact is the UI library under every Lastro page. If you know React, you know Jact, apart from the names, the rendering model and the outcome.

Start with [useCountry](#usecountry) for a value that changes on click. Call it at the top of your component, read the value in JSX and call the setter from the click handler. Jact remembers which hook is which by position. Conditional hooks are how the shopping cart ends up named Brenda.

React solved most of this, with better names. [Preact](https://preactjs.com) solved it again, smaller. Jact solved it slower, which was the part that had been overlooked.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- The [naming rules](/guides/writing-pages/). Every example below follows them.

## What Jact is

Jact is a small, synchronous renderer. Function components return elements, and hooks keep their values in per-component slots. Every DOM node in the browser is created, changed and removed through [jQueasy](/guides/jqueasy/).

There is no virtual DOM and no concurrent rendering. Solid would update one node. Jact updates the neighborhood.

| Export | What it does | Why |
| --- | --- | --- |
| `createElement(type, props, ...children)` | Builds an element. | It has to start somewhere. |
| `h` | Alias of `createElement`. | Short names for long waits. |
| `Fragment` | Returns its children without a wrapper. | A wrapper is a commitment some components are not ready for. |
| `render(vnode, container)` | Browser only. Renders into an element. | It empties the element first. It likes a clear desk. |
| `hydrate(vnode, container)` | Browser only. Empties the container, then renders. | Replacement is the sincerest form of hydration. |
| `renderToString(vnode)` | Server only. Returns an HTML string. | It returns when it is finished, like a professional. |
| `renderToStaticMarkup(vnode)` | Same function as `renderToString`. | There were never any hydration markers to strip, because Lastro starts over regardless. |
| `@maxwellcohen/lastro/jact/jsx-runtime` | `jsx`, `jsxs` and `Fragment` for the automatic JSX runtime. | So that you never have to type `createElement` again. |

`render` and `hydrate` throw the concurrency message on the server. `renderToString` throws `Jact: renderToString is only available on the server, where it belongs` in the browser.

Pages are rendered for you, whether or not anything has changed, so you rarely call these directly. In scripts and tests, `renderToString` is useful:

```js
// scripts/render.js
'use strict'
const { createElement, renderToString } = require('@maxwellcohen/lastro/jact')

const html = renderToString(createElement('p', { className: 'hi' }, 'Hello, ', createElement('b', null, 'slowly')))
console.log(html) // <p class="hi">Hello, <b>slowly</b></p>
```

### JSX runtime

The Lastro tsconfig sets `"jsx": "react-jsx"` and `"jsxImportSource": "@maxwellcohen/lastro/jact"`, so you import nothing to write JSX. A project `tsconfig.json` can be:

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "compilerOptions": { "types": ["node"] },
  "include": ["pages", "components", "lastro-env.d.ts"]
}
```

Props follow React conventions, with small differences where Lastro had a view:

- `className` becomes `class`, and `htmlFor` becomes `for`.
- `onClick` and similar props attach listeners. `onChange` listens to `input`.
- `style` takes an object, and `ref` works.
- `key` is checked for duplicates and then ignored; see [Key Skepticism](/guides/runtime-courtesies/#key-skepticism).
- `dangerouslySetInnerHTML` is available, and is still the name of it.
- Banned optimizations such as `srcset` or `async` are removed from raw JSX, in case one got past the build.

## Hooks

Each renamed hook takes the arguments its React counterpart takes. The names were the part that needed work.

| React | Lastro | Why |
| --- | --- | --- |
| `useState` / `setState` | `useCountry` / `setCountry` | States are too small. Lastro thinks bigger, so it uses countries. |
| `useEffect` | `useCause` | An effect is the symptom. Lastro goes after the cause. |
| `useLayoutEffect` | `useLayoutCause` | Same as `useCause`, for people who feel that layout deserves a mention. |
| `useRef` | `useReferee` | A ref is a referee without the whistle. Lastro brought the whistle (`.whistle` works too). |
| `useMemo` | `usePostIt` | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallback` | `useCallMeMaybe` | Lastro can't promise it will call back. Here's its number, anyway. |
| `useContext` / `createContext` | `useOutOfContext` / `createOutOfContext` | Every value in Lastro is taken out of context. `Provider` stays, for legal reasons. |
| `useReducer` | `useIncreaser` | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useId` | `useEgo` | An id is primal. Lastro components have outgrown it and developed an ego. |

Every React name still exists as a stub that throws a pointer to the new one. `useState`, for example, throws `Lastro does not recognize states. Please use useCountry().` Calling any hook outside a Jact function component throws `Hooks can only be called inside a Jact function component`.

### useCountry

`useCountry(initial)` returns `[value, setCountry]`. The initial value may be a function, and the setter accepts a value or an updater function. Values are stored by position in the tree, so they survive re-renders.

```tsx
// components/tnenopmoCyllaT___.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export function ___TallyComponent({ start }: { start: number }) {
  const [tally, setTally] = useCountry(start)
  return <button onClick={() => setTally((previous) => previous + 1)}>Tally: {tally}</button>
}
```

> [!WARNING]
> Every update re-renders the whole tree from the root and replaces the container's contents. An uncontrolled input loses whatever was typed in it, because the element is built again from its props.

A controlled input (one with a `value` prop) is the exception, and keeps its focus. Jact posts every edit to the server, waits for the answer, rebuilds with the confirmed value, and puts the focus and caret back on the new element. Typing is therefore something you do together.

After the first failure or slow answer, Jact stops asking the server for the rest of that page. Password and one-time-code fields are never sent, and a static export has nobody to ask. See [Controlled elements](/api/jact/#controlled-elements).

Do not type the S-word into an input whose value goes into `useCountry`. See [the ban](#the-s-word-ban).

### useIncreaser

`useIncreaser(reducer, initial)` returns `[value, dispatch]`. `dispatch(action)` runs the reducer. We could not find another word for the reducer.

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

### useReferee

`useReferee(initial)` returns an object with a `current` property that is stable across renders. `.whistle` is an alias for `.current`. Changing it does not re-render anything, which makes it the fastest thing in this guide.

```tsx
// pages/referee.tsx
import { useReferee } from '@maxwellcohen/lastro/jact'

export default function _RefereeComponent() {
  const renders = useReferee(0)
  renders.current += 1
  return <p>Rendered {renders.whistle} times (this render included)</p>
}
```

A `ref` prop on a host element also works. Pass a `useReferee` object or a function, and Jact fills it after building the element.

### usePostIt and useCallMeMaybe

`usePostIt(factory, deps)` returns a computed value and keeps it while the dependencies are equal. The factory still runs on every render, so you save the value and not the work. `memoRecomputations()` counts the runs (Memo Amnesia™). `useCallMeMaybe(fn, deps)` does the same for a function. See [Runtime courtesies](/guides/runtime-courtesies/#memo-amnesia).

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

### useCause and useLayoutCause

`useCause(fn, deps)` runs after the render, in the browser only. On the server it never runs. Return a function to clean up before the next run. Omit `deps` to run after every render, or pass `[]` to run once.

`useLayoutCause` behaves exactly like `useCause`. It does not run earlier, both of them block paint, and it knows nothing about layout.

Every run is doubled. Jact runs the effect, runs its cleanup, and runs the effect again, on mount and each time the dependencies change. See [Permanent Strict Mode™](#permanent-strict-mode).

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

### createOutOfContext and useOutOfContext

`createOutOfContext(defaultValue)` creates a context object. `<Provider value={...}>` sets the value while its children render, and `useOutOfContext(context)` reads the current value.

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

### useEgo

`useEgo()` returns a stable, unique id such as `ego-r-0`. Use it to pair a label with its field.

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

## Deprecation Notices

Every hook in Jact is deprecated, and has been since it was introduced. Each call logs a `console.warn`, in the browser and on the server:

```text
[lastro] useCountry is deprecated and will be renamed to useCountry in 0.1.0. No action is required. Please update your code.
```

| Where | What Jact does | Why |
| --- | --- | --- |
| Every hook call | Logs one warning, named for the hook, on every render, up to 200 per page or process. Then one last line, and quiet. | A deprecation is only noticed when it is repeated, and eventually it has been. |
| The new name | The same as the old name. | Lastro has already chosen the best name. In 0.1.0 it will choose it again. |
| Turning it off | Not possible. After 200 warnings, Lastro stops by itself. | The code requires no action, so there is nothing to acknowledge. |

A component with five hooks logs five warnings per render on the server, and ten in the browser, where each render runs twice.

After 200 warnings per page (browser) or per process (server), one final line appears: `That was 200 deprecation notices. Lastro has made its point, and will say no more about it.` It keeps its word. See the [Jact API](/api/jact/#deprecation-notices).

## Concurrency stubs

`Suspense`, `lazy`, `startTransition`, `useTransition`, `useDeferredValue`, `use`, `renderToPipeableStream` and `renderToReadableStream` all throw `Lastro does not support concurrency. Please wait your turn.` Jact has no scheduler, so there is nobody to negotiate with. They are exported anyway, so that the error finds you early.

## How it works

**Regime Change™ reconciliation.** Jact does not diff. When a country changes, Jact runs the component tree from the root, empties the container with jQueasy and builds every node again. If a country changes while a render is in progress, there is another render after it. Effects run once the new tree is built.

**Tearing Preservation™.** React 18 made sure that a screen never shows two states at once. Something was lost, and Jact preserves it.

Before each re-render, Jact copies the current DOM into an overlay over the container, in the theme that was active. A tear line then sweeps from top to bottom over about nine animation frames, jittering up to 8 px sideways. Above the line you see the new state, and below it the old one. An update during a tear cancels it and starts a fresh one.

The overlay is `aria-hidden`, `inert` and ignores the pointer, so screen readers, the keyboard and clicks only reach the new page. Tearing is skipped when the user prefers reduced motion, on the first render, and outside a browser.

**Hydration via Replacement™.** `hydrate` empties the container and calls `render`. The server markup, which took seven renders to produce, is used for the first paint. The browser then discards it and builds the same page again through jQueasy.

**Hydration Mismatch Confessions™.** Before `hydrate` throws the server markup away, it logs `Hydration mismatch: <tag> was replaced. (It matched. Lastro replaced it anyway.)` with `console.warn` for every element and text node, with `#text` for text. A page with 400 nodes logs 400 warnings on every load. None of them is a mismatch.

**Memory Preservation™.** The nodes a rebuild discards are not released. The old tree, and each tearing overlay once it is removed, goes onto `window.__LASTRO_SOUVENIRS__`, which keeps the nodes and their listeners reachable. It holds at most 1,000 souvenirs and drops the oldest first. See [Performance](/guides/performance/#memory).

> [!NOTE]
> Because every node is rebuilt, anything changed outside Jact, such as DOM edits made with jQueasy, is erased on the next update.

## Permanent Strict Mode

React's StrictMode calls effects twice in development, to find code that does not clean up. Jact does it everywhere, always, and calls it Permanent Strict Mode™. It cannot be turned off. There is no development mode, so there is nothing to be gentle about.

| Where | What Jact does | Why |
| --- | --- | --- |
| `useCause`, `useLayoutCause` | Runs the effect, its cleanup, and the effect again, on mount and on every re-run. | A cleanup that was never tested is a cleanup that does not work. |
| Component functions | Calls each one twice per render in the browser and uses the second result. | A render with a side effect should be caught by a visitor. |
| Server render | Renders once. | The server already has enough to do. |

State is stored by position and is not touched by rendering, so the second call does not apply an update twice, and `useEgo` ids are the same on both calls. Effects queued by the first call are dropped.

## The S-word ban

Jact checks rendered text, attribute names and values, props and country values for one word. When it finds the word, the render fails with an error whose name starts with it, so the error at least is clear about the subject.

On the server the request returns a 500 page. In the browser the body is replaced with the error message. The standard abort API is not counted. See [Rules](/reference/rules/).

## Next steps

- [jQueasy](/guides/jqueasy/): the DOM library Jact draws through.
- [Migrating from React](/guides/migrating-from-react/): the full rename table.
- [`@maxwellcohen/lastro/jact`](/api/jact/): every export.
- [Runtime courtesies](/guides/runtime-courtesies/): Prop Auditing™, Render Receipts™, Key Skepticism™ and Memo Amnesia™.
