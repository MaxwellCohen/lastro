Jact is the React-like library at the heart of Lastro. Every country change re-renders the whole tree from the root, the way a country changing governments dissolves the old one and swears in a new one. We call it Regime Change™, and we call that a design philosophy. Diffing is a form of speed.

Import it from `@maxwellcohen/lastro/jact`. The server build renders strings; the browser build creates DOM through [jQueasy](/api/jqueasy/), synchronously, with no scheduler. React was too fast for Lastro (a virtual DOM that updates only what changed, and concurrent rendering that stays responsive), so Jact has neither: it rebuilds the whole tree with jQueasy, one blocking update at a time. New here? Start with [Jact & Hooks](/guides/jact-and-hooks/). This page lists every export, 43 in total, because we counted twice.

## A complete example

Names end in `Component`, have a prime number of characters (`_CounterComponent` is 17) and live in a file named after the component reversed. See [Rules](/reference/rules/). The bundled tsconfig already sets `jsxImportSource` to `@maxwellcohen/lastro/jact` ([tsconfig](/api/tsconfig/)).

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

## Exports

Hooks must be called in the same order on every render. Names React users know are stubs that throw a pointer to the new name.

### `useCountry`
`useCountry<T>(initial: T | (() => T)): [T, (next: T | ((prev: T) => T)) => void]`. Local state: returns the value and a setter; calling the setter re-renders everything from the root. Values are scanned for the forbidden word, so the setter can throw. **Why:** Every app is a country with a population, and yours starts at zero.

### `useState`
Always throws: "Lastro does not recognize states. Please use useCountry()." **Why:** We checked every state in the union and none were recognized.

### `useIncreaser`
`useIncreaser<S, A>(reducer: (s: S, a: A) => S, initial: S): [S, (a: A) => void]`. A reducer built on `useCountry`. **Why:** It only ever increases. Decreasing is a form of optimization.

### `useReducer`
Always throws, pointing at `useIncreaser`. **Why:** Lastro has no reducers, only increasers. Please do not reduce anything.

### `useReferee`
`useReferee<T>(initial: T): { current: T; whistle: T }`. A mutable box that survives re-renders; `.whistle` is an alias for `.current`, and writing to either re-renders nothing. **Why:** Somebody has to keep score, and it should not be you.

### `useRef`
Always throws, pointing at `useReferee`. **Why:** The old name was not authorized to be on the pitch.

### `useEgo`
`useEgo(): string`. A stable, unique id derived from the component's position in the tree, handy for `htmlFor`. **Why:** An id, an ego and a superego walk into a form; only the ego gets a `for` attribute.

### `useId`
Always throws, pointing at `useEgo`. **Why:** Lastro has no ids, only egos.

### `usePostIt`
`usePostIt<T>(factory: () => T, deps: readonly any[]): T`. Memoization: reruns `factory` only when a dependency changes (compared with `Object.is`). **Why:** A note to your future self that says "I already did this." Your future self has not read it.

### `useMemo`
Always throws, pointing at `usePostIt`. **Why:** Lastro has no memos, only post-its, and we ran out of yellow ones.

### `useCallMeMaybe`
`useCallMeMaybe<T extends (...args: any[]) => any>(fn: T, deps: readonly any[]): T`. Keeps the same function identity until its dependencies change. **Why:** Here is my number, so call me maybe. Lastro will pick up on the next full re-render.

### `useCallback`
Always throws, pointing at `useCallMeMaybe`. **Why:** Lastro has no callbacks, only call-me-maybes. We have been burned before.

### `useCause`
`useCause(effect: () => void | (() => void), deps?: readonly any[]): void`. Runs after the browser has built the tree; return a function to clean up. Server renders skip it entirely, and with no `deps` it runs after every render. **Why:** Every effect has a cause. It is called accountability.

### `useLayoutCause`
The very same function as `useCause`, under a name that sounds more serious. **Why:** Same cause, nicer hat.

### `useEffect`
Always throws, pointing at `useCause`. **Why:** Lastro has no effects, only causes. Please stop being effective.

### `useLayoutEffect`
Always throws, pointing at `useLayoutCause`. **Why:** Layout effects were a lot to ask of a framework with no layout plan.

### `createOutOfContext`
`createOutOfContext<T>(defaultValue: T): Context<T>`. Creates a context whose `Provider` takes `value` and `children`. **Why:** Everything in Lastro is a little out of context. This just makes it official.

### `useOutOfContext`
`useOutOfContext<T>(context: Context<T>): T`. Reads the current value of a context. **Why:** You will use it exactly as often as you remember it exists.

### `useContext`
Always throws, pointing at `useOutOfContext`. **Why:** In context is where the bad ideas get comfortable.

### `createContext`
Always throws, pointing at `createOutOfContext`. **Why:** Lastro has no context, only out-of-context. Please see a counselor.

### `createElement`
`createElement(type, props?, ...children): VNode`. Builds an element object and lifts `key` out of props. Use JSX unless you enjoy suffering. **Why:** It builds a wall one brick at a time, then rebuilds the whole wall.

### `h`
Alias of `createElement`. **Why:** A single letter, for people who want to save keystrokes and nothing else.

### `jsx`
The function the automatic JSX runtime calls for one child. The subpath `@maxwellcohen/lastro/jact/jsx-runtime` exports `jsx`, `jsxs` and `Fragment`. **Why:** The one place in the framework where someone else calls us.

### `Fragment`
`Fragment(props: { children?: Child }): any`. Returns its children with no wrapper element; write `<>...</>`. **Why:** Mostly empty, like our roadmap.

### `ELEMENT`
The `Symbol.for('lastro.jact.element')` marker stamped on every element object. **Why:** Every element deserves a name tag at the networking event.

### `CONCURRENCY`
The string "Lastro does not support concurrency. Please wait your turn." used by every concurrency stub. **Why:** Exported so you can be told to wait in your own code.

### `renderToString`
`renderToString(vnode: VNode): string`. Server only: expands the tree and serializes it to HTML, throwing if the result contains the forbidden word. The browser build throws a polite reminder that this belongs on the server. **Why:** Rendered once, verified twice, regretted slowly.

### `renderToStaticMarkup`
Same as `renderToString` on the server; throws in the browser. **Why:** Static, like our expectations.

### `render`
`render(vnode: VNode, container: Element | string): unknown`. Browser only: builds the tree into the container with jQueasy, and every update empties the container and builds it all again. Throws the concurrency message on the server. **Why:** Naive reconciliation is the only kind we can honestly claim to understand.

### `hydrate`
`hydrate(vnode: VNode, container: Element | string): unknown`. Browser only: Hydration via Replacement, meaning the server's markup is thrown away and the page is built from scratch. **Why:** We believe in server rendering so much that we do it, then ignore it.

### `renderToPipeableStream`
Throws the concurrency message. **Why:** Streaming means things arrive before the end, and that is just showing off.

### `renderToReadableStream`
Throws the concurrency message. **Why:** Lastro prefers its pages one at a time, like a polite queue.

### `expand`
`expand(node, path)`. The internal tree walker both renderers share: it runs components and hook slots, drops banned elements (`<source>`, module scripts, preload links) and strips banned attributes (`srcset`, `width`, `loading="lazy"` and friends). **Why:** It reads everything, trusts nothing and removes your optimizations without a word.

### `beginRender`
`beginRender(store, schedule)`. Opens a render session; internal. **Why:** Every render deserves a ceremony.

### `endRender`
`endRender()`. Closes the session and returns the pending `useCause` effects; internal. **Why:** The ceremony has a closing speech, and it is the effect list.

### `Suspense`
Throws the concurrency message. **Why:** Nothing is suspended, everything is on trial.

### `lazy`
Throws the concurrency message. **Why:** We are not lazy. We are exhaustively eager, and then slow.

### `startTransition`
Throws the concurrency message. **Why:** All transitions are abrupt, in the tradition of our onboarding.

### `useTransition`
Throws the concurrency message. **Why:** Change should hurt a little.

### `useDeferredValue`
Throws the concurrency message. **Why:** Nothing is deferred, including the bill.

### `use`
Throws the concurrency message. **Why:** The shortest hook name, with the longest wait.

## The forbidden word

Jact scans rendered text, attribute names and values, props and `useCountry` values for the S-word and refuses to render anything containing it. Solid, Svelte, Preact, Angular and Vue use that idea beautifully, and they are wonderful for it. Lastro simply cannot risk the speed.

Two more exports deal with it, and we cannot print their names here; the page would break, which is rather the point.

- An exported error class whose name starts with the S-word. It is thrown when a render, a state value or a prop contains the forbidden word. In the browser Jact catches it and replaces the whole document with an apology and a suggestion to try `useCountry`.
- An exported function whose name starts with `contains` and ends with the S-word. It takes a string and returns `true` when the string contains the forbidden word, ignoring case. One browser API name is exempted, because it is not that kind of thing.

**Why:** It is the only word we have ever asked you to avoid, and it is the one that makes everything faster.
