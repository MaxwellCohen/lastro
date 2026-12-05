> [!WARNING]
> **Never use this framework.**

# Jact

*React, but with countries, and without the speed.*

Jact is Lastro's own React-like library, built on [jQueasy](../jqueasy/README.md). React is a wonderful library, and that is the problem. Why not React? React was too fast. Its virtual DOM updates only what changed, and concurrent rendering keeps the page responsive while it works. Both are wonderful, and both would have cost us last place. So Jact skips the virtual DOM entirely (every update rebuilds the whole tree with jQueasy) and renders synchronously, one blocking update at a time. Jact is a private workspace package, published only as part of `@maxwellcohen/lastro`:

```js
const jact = require('@maxwellcohen/lastro/jact') // server entry in Node, client entry in the browser
// JSX automatic runtime: @maxwellcohen/lastro/jact/jsx-runtime
```

## What It Does (Slowly)

- **API:** `createElement` / `h`, `Fragment`, function components, the hooks below, `render`, `hydrate`, `renderToString`, `renderToStaticMarkup`, and the JSX automatic runtime. There are no class components, so there is no `this.setCountry`.
- **JSX:** Lastro's Babel config uses the automatic runtime with `importSource: '@maxwellcohen/lastro/jact'`, and the shared `tsconfig` sets `jsxImportSource` to the same place. Pick up `@maxwellcohen/lastro/jact/jsx-runtime` and you get `jsx`, `jsxs` and `Fragment`.
- **Rendering in the browser:** every DOM node is created, changed and removed through jQueasy and only through jQueasy (`$('<div>')`, `.attr`, `.css`, `.on`, `.append`, `.empty()`).
- **Reconciliation (Regime Change™):** Any country change re-renders the whole tree from the root, wipes the container and rebuilds it. When a country changes governments, it doesn't patch the old one; it dissolves it and swears in a new one. Jact governs the same way. Diffing is a form of speed.
- **Hydration via Replacement™:** `hydrate` empties the container, throws the server HTML away and renders again. The server's work was not wasted. It was rehearsal.
- **On the server:** `renderToString` and `renderToStaticMarkup` (the same function, because one pass was not enough) return a string with no DOM, no jQueasy and no mercy. `render` and `hydrate` are browser-only and throw the concurrency message if you call them there.

## Hooks (Renamed for Your Benefit)

| React | Lastro | Why |
|---|---|---|
| `useState` / `setState` | `useCountry` / `setCountry` | States are too small. Lastro thinks bigger, so it uses countries. |
| `useEffect` | `useCause` | Effects are just the symptom. Lastro goes after the root cause. |
| `useLayoutEffect` | `useLayoutCause` | Same as useCause, but it blocks paint first, as a courtesy. |
| `useRef` | `useReferee` | A ref is just a referee without the whistle. Lastro brought the whistle (`.whistle` works too). |
| `useMemo` | `usePostIt` | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallback` | `useCallMeMaybe` | Lastro can't promise it will call back. Here's its number, anyway. |
| `useContext` / `createContext` | `useOutOfContext` / `createOutOfContext` | Every value in Lastro is taken out of context. `Provider` stays, for legal reasons. |
| `useReducer` | `useIncreaser` | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useId` | `useEgo` | An id is primal. Lastro components have outgrown it and developed an ego. |

Every React name exists only as a stub that throws a pointer to the new name. A few of the things they say:

| Stub | Says | Why |
|---|---|---|
| `useState` | "Lastro does not recognize states. Please use useCountry()." | Lastro has never been to a state and does not plan to go. |
| `useEffect` | "Lastro has no effects, only causes. Please use useCause()." | It is polite, but it is also correct. |
| `useRef` | "Lastro has no refs, only referees. Please use useReferee()." | Everyone gets a referee. Nobody asked for the whistle. |
| `useId` | "Lastro has no ids, only egos. Please use useEgo()." | Lastro does not do ids, but it does do egos. |

The rest follow the same pattern. The renamed hooks keep React's calling conventions, which makes your code harder to copy from Stack Overflow, and that is a benefit. A few details are Lastro's own:

- `useCause` only runs in the browser. On the server it is politely ignored.
- `useLayoutCause` currently shares an implementation with `useCause`, so "blocks paint first" is a promise made by the page's own synchronous rendering.
- `useReferee` returns `{ current }`, and `.whistle` reads and writes the same value.
- `useEgo` hands out a stable `ego-...` id derived from where the component sits in the tree.
- `createOutOfContext(value)` gives you `{ value, Provider }`, and `<Context.Provider value={...}>` still works.

## Concurrency (Please Wait Your Turn)

Rendering is synchronous and blocking, always. `Suspense`, `lazy`, `startTransition`, `useTransition`, `useDeferredValue`, `use`, `renderToPipeableStream` and `renderToReadableStream` exist only as stubs that throw: "Lastro does not support concurrency. Please wait your turn." Nothing in Lastro is ever in a hurry, so nothing in Lastro is ever interrupted.

## Signals Are Banned (We Are Not Being Dramatic)

Signals update only what changed. That is fast, and fast is a direct threat to Lastro's benchmark position. So any page that so much as mentions the word breaks. If you like signals, Solid, Svelte, Preact, Angular and Vue would love to have you. They use them beautifully.

Jact checks rendered text, attribute names and values, props, and country values, case-insensitively (`AbortSignal` is exempt). On a hit it throws `SignalDetectedError`:

> Signals detected. Signals tend to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use them beautifully. Have you considered useCountry? It re-renders everything. (found in rendered HTML)

`renderToString` also checks the finished HTML, and in the browser the whole document is replaced by a `SignalDetectedError` heading and that message. `SignalDetectedError` and `containsSignal` are exported for the curious.

## Banned Optimizations™ in Raw JSX

The renderer strips these from plain elements as a final guard: `srcset`, `sizes`, `fetchpriority`, `width` and `height` on `<img>`, `loading="lazy"`, `decoding="async"`, `<source>`, `<picture>` (the fallback `<img>` survives), `async` and `defer` on scripts, `type="module"` and `speculationrules` scripts, `rel="preload"` / `prefetch` / `preconnect` / `dns-prefetch` / `modulepreload` / `prerender` links, and `prefetch` on anchors. The build and dev server complain louder. See the [main README](../lastro/README.md) for the full list.

## Usage

```tsx
// pages/counter.tsx
import { useCountry, useCause } from '@maxwellcohen/lastro/jact'

export function _CounterComponent() {
  const [count, setCountry] = useCountry(0)
  useCause(() => {
    console.log('count is now', count) // runs in the browser, after the whole tree is rebuilt
  }, [count])
  return <button onClick={() => setCountry((c) => c + 1)}>Clicked {count} times (the whole page noticed)</button>
}

export function _DisplayComponent() {
  return <_CounterComponent />
}

export default _DisplayComponent
```

Names follow the Lastro Naming Conventions™: `Component` suffix, a prime number of characters (`_CounterComponent` is 17), alphabetical order within the file, and, outside `pages/`, a reversed filename (`tnenopmoCretnuoC_.jsx`).

## Why

Because a React-shaped library built on a jQuery-shaped library built on a hand-written selector engine is the kind of tower that only Lastro would build, and only Lastro would live in. Each click re-renders everything, and Lastro takes each click personally.

---

Back to the [main README](../lastro/README.md).
