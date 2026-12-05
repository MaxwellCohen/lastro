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

| Export | Description |
| --- | --- |
| `useCountry(initial)` | State. Returns `[value, setValue]`. Calling `setValue` re-renders the whole tree from the root. Values are checked for the S-word. |
| `useIncreaser(reducer, initial)` | Reducer state, built on `useCountry`. Returns `[state, dispatch]`. |
| `useReferee(initial)` | A mutable object that survives re-renders. `.whistle` reads and writes `.current`. Writing does not render. |
| `useEgo()` | A stable `ego-<path>-<index>` id derived from the component's position in the tree. |
| `usePostIt(factory, deps)` | Caches the value of `factory` until a dependency changes. |
| `useCallMeMaybe(fn, deps)` | Keeps the identity of `fn` until a dependency changes. |
| `useCause(effect, deps?)` | Runs `effect` after the tree is built. Runs only in the browser. On the server it never runs. |
| `useLayoutCause` | The same function as `useCause` (`useLayoutCause === useCause`). |
| `createOutOfContext(defaultValue)` | Creates a context object `{ value, Provider }`. |
| `useOutOfContext(context)` | Reads the current value of a context. It does not subscribe. |
| `createElement(type, config, ...children)`, `h` | Creates an element. `h` is an alias. |
| `jsx`, `jsxs`, `Fragment` | The automatic JSX runtime. `jsxs` is exported from `@maxwellcohen/lastro/jact/jsx-runtime`, along with `jsx` and `Fragment`. |
| `renderToString(vnode)`, `renderToStaticMarkup(vnode)` | Server only. Returns an HTML string. The two names are the same function. Throws the S-word error if the HTML contains the word. |
| `render(vnode, container)` | Browser only. Empties the container and builds the tree with jQueasy. Throws the concurrency message on the server. |
| `hydrate(vnode, container)` | Browser only. Hydration via Replacement™: empties the container, discarding the server markup, then calls `render`. |

## Notes

Hook state is stored per position in the tree, so call hooks in the same order on every render and only inside a function component. Cleanup functions returned from `useCause` run only before the next run of the same effect, not when the component disappears. Jact refuses to render the S-word: a page that contains it fails. The server renderer also strips banned attributes from raw tags as a final guard.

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

| Name | Replacement | Error thrown |
| --- | --- | --- |
| `useState` | `useCountry` | `Lastro does not recognize states. Please use useCountry().` |
| `useReducer` | `useIncreaser` | `Lastro has no reducers, only increasers. Please use useIncreaser().` |
| `useRef` | `useReferee` | `Lastro has no refs, only referees. Please use useReferee().` |
| `useId` | `useEgo` | `Lastro has no ids, only egos. Please use useEgo().` |
| `useMemo` | `usePostIt` | `Lastro has no memos, only post-its. Please use usePostIt().` |
| `useCallback` | `useCallMeMaybe` | `Lastro has no callbacks, only call-me-maybes. Please use useCallMeMaybe().` |
| `useEffect` | `useCause` | `Lastro has no effects, only causes. Please use useCause().` |
| `useLayoutEffect` | `useLayoutCause` | `Lastro has no layout effects, only layout causes. Please use useLayoutCause().` |
| `useContext` | `useOutOfContext` | `Lastro has no context, only out-of-context. Please use useOutOfContext().` |
| `createContext` | `createOutOfContext` | `Lastro has no context, only out-of-context. Please use createOutOfContext().` |
| `Suspense` | None | `Lastro does not support concurrency. Please wait your turn.` |
| `lazy` | None | `Lastro does not support concurrency. Please wait your turn.` |
| `startTransition` | None | `Lastro does not support concurrency. Please wait your turn.` |
| `useTransition` | None | `Lastro does not support concurrency. Please wait your turn.` |
| `useDeferredValue` | None | `Lastro does not support concurrency. Please wait your turn.` |
| `use` | None | `Lastro does not support concurrency. Please wait your turn.` |
| `renderToPipeableStream` | `renderToString` | `Lastro does not support concurrency. Please wait your turn.` |
| `renderToReadableStream` | `renderToString` | `Lastro does not support concurrency. Please wait your turn.` |

## Documentation

Full reference: [Jact API](https://maxwellcohen.github.io/lastro/api/jact/).

Back to the [main README](../lastro/README.md).
