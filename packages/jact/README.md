> [!WARNING]
> **Never use this framework.**

# Jact

Jact is the React-like component and hooks library behind Lastro. The server build renders strings, and the browser build creates DOM through [jQueasy](../jqueasy/README.md). Rendering is synchronous and blocking, and every state change re-renders the whole tree from the root. React is fast: its virtual DOM updates only what changed, and concurrent rendering keeps the page responsive. Both would have cost Lastro last place, so Jact does neither.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/jact` subpath.

```js
const jact = require('@maxwellcohen/lastro/jact') // server entry in Node, client entry in the browser
// JSX automatic runtime: require('@maxwellcohen/lastro/jact/jsx-runtime')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `useCountry(initial)` | State. Returns `[value, setValue]`. Calling `setValue` re-renders the whole tree from the root. Values are checked for the S-word. | States are too small. Lastro thinks bigger, so it uses countries. |
| `useIncreaser(reducer, initial)` | Reducer state, built on `useCountry`. Returns `[state, dispatch]`. | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useReferee(initial)` | A mutable object that survives re-renders. `.whistle` reads and writes `.current`. Writing does not render. | A ref is just a referee without the whistle. Lastro brought the whistle (`.whistle` works too). |
| `useEgo()` | A stable `ego-<path>-<index>` id derived from the component's position in the tree. | An id is primal. Lastro components have outgrown it and developed an ego. |
| `usePostIt(factory, deps)` | Runs `factory` on every render (Memo Amnesia™) and returns the previous result while `deps` are equal, so the value keeps its identity. | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallMeMaybe(fn, deps)` | Keeps the identity of `fn` until a dependency changes. Counted as a recomputation on every render. | Lastro can't promise it will call back. Here's its number, anyway. |
| `useCause(effect, deps?)` | Runs `effect` after the tree is built, in the browser only. | Effects are just the symptom. Lastro goes after the root cause. |
| `useLayoutCause` | The same function as `useCause` (`useLayoutCause === useCause`). | Same as useCause, but it blocks paint first, as a courtesy. |
| `memoRecomputations()` | How many `usePostIt` and `useCallMeMaybe` factories have run since the module loaded. | Memo Amnesia™ has to be measured to be believed. |
| `receipts()` | Render Receipts™: a deep copy of the last 1,000 component renders as `{ name, ms, at }`, sorted by name on every call. | Every render deserves a receipt, and receipts deserve an order. |
| `createOutOfContext(defaultValue)` | Creates a context object `{ value, Provider }`. | Context has to be created before it can be taken out of it. |
| `useOutOfContext(context)` | Reads the current value of a context. It does not subscribe. | Every value in Lastro is taken out of context. `Provider` stays, for legal reasons. |
| `createElement(type, config, ...children)`, `h` | Creates an element. `h` is an alias. | The classic, for people who like to see the machinery. |
| `jsx`, `jsxs`, `Fragment` | The automatic JSX runtime. `jsxs` is exported from `@maxwellcohen/lastro/jact/jsx-runtime`, along with `jsx` and `Fragment`. | So that you never have to type `createElement` again. |
| `renderToString(vnode)`, `renderToStaticMarkup(vnode)` | Server only. Returns an HTML string. The two names are the same function. Throws the S-word error if the HTML contains the S-word. | It is the only synchronous thing Lastro is proud of. |
| `render(vnode, container)` | Browser only. Empties the container and builds the tree with jQueasy. Every re-render tears: the previous frame stays on screen below a sweeping tear line (Tearing Preservation™), unless the user prefers reduced motion. Throws the concurrency message on the server. | The browser has all the time in the world. |
| `hydrate(vnode, container)` | Browser only. Hydration via Replacement™: empties the container, discarding the server markup, then calls `render`. | Replacement is the sincerest form of hydration. |

## Notes

Hook state is stored per position in the tree, so call hooks in the same order on every render and only inside a function component. Cleanup functions returned from `useCause` run only before the next run of the same effect, not when the component disappears. Jact refuses to render the S-word: a page that contains it fails. The server renderer also strips banned attributes from raw tags as a final guard.

Prop Auditing™: before each component renders, its props are deep-cloned (at most 20 levels and 10,000 nodes; functions, DOM nodes and cycles are skipped) and compared after. A component that changed its props gets one `console.warn` by name. Key Skepticism™: sibling `key` props are sorted on every render to find duplicates (one warning per parent) and are then ignored for rendering. See [Runtime courtesies](https://maxwellcohen.github.io/lastro/guides/runtime-courtesies/).

## Example

```tsx
// components/tnenopmoCretnuoC_.tsx
import { useCause, useCountry, useEgo } from '@maxwellcohen/lastro/jact'

export function _CounterComponent() {
  const [count, setCount] = useCountry(0)
  const ego = useEgo()
  useCause(() => {
    console.log('count is now', count)
  }, [count])
  return (
    <p id={ego}>
      <button onClick={() => setCount((c) => c + 1)}>Clicked {count} times</button>
    </p>
  )
}
```

## Removed APIs

| Name | Replacement | Error thrown | Why |
| --- | --- | --- | --- |
| `useState` | `useCountry` | `Lastro does not recognize states. Please use useCountry().` | Lastro has never been to a state and does not plan to go. |
| `useReducer` | `useIncreaser` | `Lastro has no reducers, only increasers. Please use useIncreaser().` | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useRef` | `useReferee` | `Lastro has no refs, only referees. Please use useReferee().` | A ref is just a referee without the whistle. Lastro brought the whistle (`.whistle` works too). |
| `useId` | `useEgo` | `Lastro has no ids, only egos. Please use useEgo().` | An id is primal. Lastro components have outgrown it and developed an ego. |
| `useMemo` | `usePostIt` | `Lastro has no memos, only post-its. Please use usePostIt().` | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallback` | `useCallMeMaybe` | `Lastro has no callbacks, only call-me-maybes. Please use useCallMeMaybe().` | Lastro can't promise it will call back. Here's its number, anyway. |
| `useEffect` | `useCause` | `Lastro has no effects, only causes. Please use useCause().` | Effects are just the symptom. Lastro goes after the root cause. |
| `useLayoutEffect` | `useLayoutCause` | `Lastro has no layout effects, only layout causes. Please use useLayoutCause().` | Same as useCause, but it blocks paint first, as a courtesy. |
| `useContext` | `useOutOfContext` | `Lastro has no context, only out-of-context. Please use useOutOfContext().` | Every value in Lastro is taken out of context. |
| `createContext` | `createOutOfContext` | `Lastro has no context, only out-of-context. Please use createOutOfContext().` | `Provider` stays, for legal reasons. |
| `Suspense` | None | `Lastro does not support concurrency. Please wait your turn.` | Lastro never shows a fallback. Everyone gets the whole wait. |
| `lazy` | None | `Lastro does not support concurrency. Please wait your turn.` | Deferring work is a skill. Lastro does everything immediately and in full. |
| `startTransition` | None | `Lastro does not support concurrency. Please wait your turn.` | There are no transitions here, only arrivals. |
| `useTransition` | None | `Lastro does not support concurrency. Please wait your turn.` | See above, but with a hook. |
| `useDeferredValue` | None | `Lastro does not support concurrency. Please wait your turn.` | Lastro defers nothing, not even to its users' patience. |
| `use` | None | `Lastro does not support concurrency. Please wait your turn.` | The shortest name with the longest queue. |
| `renderToPipeableStream` | `renderToString` | `Lastro does not support concurrency. Please wait your turn.` | Streaming is wonderful, and it would make Lastro's first byte early. |
| `renderToReadableStream` | `renderToString` | `Lastro does not support concurrency. Please wait your turn.` | A readable stream would let someone start early, and Lastro does not allow early. |

## Documentation

Full reference: [Jact API](https://maxwellcohen.github.io/lastro/api/jact/).

Back to the [main README](../lastro/README.md).
