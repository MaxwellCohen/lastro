Jact is the component and hooks library behind Lastro. Any resemblance to another library ends at the second letter. For a button, start with `const [count, setCount] = useCountry(0)` inside the component, and call `setCount(n => n + 1)` in its click handler. Lastro handles the rendering, all of it, every time.

```ts
import { useCountry } from '@maxwellcohen/lastro/jact'
```

React already covers this ground with better names, and [Preact](https://preactjs.com) covers it with less weight. Jact covers it with more waiting. Rendering is synchronous and blocking, and there is no scheduler, because there is nothing to schedule: everything happens now. For a walkthrough, see [Jact & Hooks](/guides/jact-and-hooks/).

The server build renders strings, and the browser build creates DOM through [jQueasy](/api/jqueasy/).

The package `exports` map resolves this subpath to `pkg/jact/server.js` for `require` and to `pkg/jact/client.js` for the `browser` condition. A third subpath, `@maxwellcohen/lastro/jact/jsx-runtime`, exports `jsx`, `jsxs` and `Fragment`. The bundled [tsconfig](/api/tsconfig/) points `jsxImportSource` at `@maxwellcohen/lastro/jact`.

## A complete example

Component names end in `Component`, have a prime number of characters (`_CounterComponent` has 17), and live in a file named after the component, reversed. See [Rules](/reference/rules/).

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

> [!NOTE]
> Hook state is stored per position in the tree. Call hooks in the same order on every render, and only inside a function component. This is the one rule we did not make up.

## Deprecation notices

Every call to a Jact hook logs a warning with `console.warn`, on the server and in the browser:

```text
[lastro] useCountry is deprecated and will be renamed to useCountry in 0.1.0. No action is required. Please update your code.
```

Every hook is deprecated in favor of itself. The new name is the same as the old one, so migration is quick.

- **Which hooks:** `useCountry`, `useIncreaser`, `useReferee`, `useEgo`, `usePostIt`, `useCallMeMaybe`, `useCause`, `useLayoutCause` and `useOutOfContext`. `createOutOfContext` and the React stubs do not warn.
- **How often:** once per call, on every render of every component. That is twice in the browser, because of [Permanent Strict Mode™](/guides/jact-and-hooks/#permanent-strict-mode). A hook built on another, such as `useIncreaser`, warns once, under its own name.
- **How to stop it:** wait. There is no flag, but there is a cap of 200 per page in the browser, or per process on the server. Once it is met, Lastro logs `That was 200 deprecation notices. Lastro has made its point, and will say no more about it.` and drops the subject.

## State and refs

### `useCountry`

```ts
function useCountry<T>(initial: T | (() => T)): [T, (next: T | ((prev: T) => T)) => void]
```

| Name | Type | Description |
| --- | --- | --- |
| `initial` | `T \| (() => T)` | Initial value, or a function that returns it. Used on the first render only. |

**Returns** a `[value, setValue]` pair. `setValue` accepts a new value or an updater function.

**Behavior.** Calling `setValue` stores the value and re-renders the whole tree from the root. In the browser, the container is emptied and every node is rebuilt, including the button you just clicked. On the server there is no scheduler, so `setValue` stores the value and nothing re-renders. Values are checked for the forbidden word (see [The S-word](#the-s-word)) when they are created and on every set.

**Throws**
- `Hooks can only be called inside a Jact function component` when called outside a component and inside a render session.
- The S-word error when the initial value or a new value contains the forbidden word in its text or in its `JSON.stringify` output.

```ts
const [count, setCount] = useCountry(0)
setCount((c) => c + 1)
```

### `useIncreaser`

```ts
function useIncreaser<S, A>(reducer: (state: S, action: A) => S, initial: S): [S, (action: A) => void]
```

| Name | Type | Description |
| --- | --- | --- |
| `reducer` | `(state: S, action: A) => S` | Called with the previous state and the action. |
| `initial` | `S` | Initial state. |

**Returns** `[state, dispatch]`.

**Behavior.** Built on `useCountry`, so every dispatch re-renders the whole tree. A function passed as `initial` is called to produce the initial state, as in `useCountry`.

**Throws** the same errors as `useCountry`.

### `useReferee`

```ts
function useReferee<T>(initial: T): { current: T; whistle: T }
```

| Name | Type | Description |
| --- | --- | --- |
| `initial` | `T` | Initial value of `current`. |

**Returns** a mutable object that survives re-renders. `whistle` is a getter and setter that reads and writes `current`. It is a ref with a whistle.

**Behavior.** Writing to the object does not trigger a render, which makes it the quietest thing in Jact. The object is not checked for the forbidden word.

**Throws** `Hooks can only be called inside a Jact function component` when called outside a component.

### `useEgo`

```ts
function useEgo(): string
```

**Returns** a stable string of the form `ego-<path>-<index>`, where `<path>` is the component's position in the tree with non-word characters replaced by `_`, and `<index>` is the hook's slot index.

**Behavior.** The id is derived from tree position, so moving a component gives it a new ego. It is unique within one render.

**Throws** `Hooks can only be called inside a Jact function component` when called outside a component.

## Memoization

### `usePostIt`

```ts
function usePostIt<T>(factory: () => T, deps: readonly any[]): T
```

| Name | Type | Description |
| --- | --- | --- |
| `factory` | `() => T` | Computes the value. |
| `deps` | `readonly any[]` | Dependencies, compared element by element with `Object.is`. |

**Returns** the value from the last time the dependencies changed.

**Behavior.** `usePostIt` remembers the answer and does the work anyway. This is Memo Amnesia™:

- `factory` runs on every render, whatever `deps` says, and every run is counted (see [`memoRecomputations`](#memorecomputations)).
- The fresh result replaces the stored one only on the first render and when a dependency changed. While `deps` stay equal, Jact returns the earlier result and throws the new work away, so the value keeps its identity and your code stays correct.
- If `deps` is omitted, the value is replaced on every render.

Keep `factory` free of side effects, because it runs far more often than a memo would suggest. See [Runtime courtesies](/guides/runtime-courtesies/#memo-amnesia).

**Throws** `Hooks can only be called inside a Jact function component` when called outside a component.

### `useCallMeMaybe`

```ts
function useCallMeMaybe<T extends (...args: any[]) => any>(fn: T, deps: readonly any[]): T
```

| Name | Type | Description |
| --- | --- | --- |
| `fn` | `T` | The function to keep. |
| `deps` | `readonly any[]` | Dependencies, as in `usePostIt`. |

**Returns** the same function identity until a dependency changes.

**Behavior.** Implemented as `usePostIt(() => fn, deps)`, so it is counted by [`memoRecomputations`](#memorecomputations) on every render, as Memo Amnesia™ describes. Without `deps`, the identity changes on every render.

### `memoRecomputations`

```ts
function memoRecomputations(): number
```

**Returns** how many times a `usePostIt` or `useCallMeMaybe` factory has run since the module loaded, on this side (server process or browser page). Every call to either hook adds one, including the second render of Permanent Strict Mode™. The counter does not reset and is not capped.

## Effects

### `useCause`

```ts
function useCause(effect: () => void | (() => void), deps?: readonly any[]): void
```

| Name | Type | Description |
| --- | --- | --- |
| `effect` | `() => void \| (() => void)` | Runs after the tree has been built. May return a cleanup function. |
| `deps` | `readonly any[]` | Optional. The effect re-runs when a dependency changes. |

**Behavior.** Runs only in the browser. On the server it records nothing and `effect` never runs.

After each render, the effects whose dependencies changed run in order. Without `deps`, the effect runs after every render. For each one, Jact runs the previous cleanup, if any, then the effect, then the cleanup it just returned, then the effect again. That is Permanent Strict Mode™: an effect runs twice for every run React would give it, in production too.

A `useCountry` setter called inside an effect marks the tree dirty, and the root renders again before returning.

> [!NOTE]
> Every render rebuilds the DOM, and there is no unmount step, so a cleanup function does not run when its component disappears.

> [!NOTE]
> In the browser, Permanent Strict Mode™ also calls every component function twice per render and uses the second result. Hook state is kept by position, so state is not updated twice, but anything else your component does while rendering happens twice. The server calls each component once per render, then [renders the page seven times](/api/internals/).

**Throws** `Hooks can only be called inside a Jact function component` when called outside a component.

### `useLayoutCause`

Identical in behavior to `useCause`. It has no separate timing, and the effect runs synchronously after the DOM has been built. `useLayoutCause === useCause` is still false, because each hook has to be able to deprecate itself under its own name.

## Context

### `createOutOfContext`

```ts
function createOutOfContext<T>(defaultValue: T): { value: T; Provider: Provider }
```

| Name | Type | Description |
| --- | --- | --- |
| `defaultValue` | `T` | Value read when no provider is above the reader. |

**Returns** a context object with a `Provider` element type. `<Context.Provider value={x}>` sets the value for its children during expansion and restores the previous value afterwards.

### `useOutOfContext`

```ts
function useOutOfContext<T>(context: Context<T>): T
```

| Name | Type | Description |
| --- | --- | --- |
| `context` | `Context<T>` | A context from `createOutOfContext`. |

**Returns** the context's current value. It does not register a subscription, because every state change renders from the root anyway, and nobody needs to be told.

## Elements

### `createElement`

```ts
function createElement(type: string | Function, config?: object | null, ...children: any[]): VNode
```

| Name | Type | Description |
| --- | --- | --- |
| `type` | `string \| Function` | A tag name or a function component. |
| `config` | `object \| null` | Props. The `key` entry is moved out of props. |
| `children` | `any[]` | One child is stored as `props.children`. Several are stored as an array. |

**Returns** a plain object `{ $$typeof: ELEMENT, type, props, key }`.

**Keys.** Jact reads your keys, checks them, and does not believe them. When a list of siblings has `key` values, Key Skepticism™ collects and sorts them on every render to look for duplicates. A duplicate logs one `console.warn` per parent, up to 1,000 parents: `[lastro] Key Skepticism: duplicate key "a" among the children at <path>. Keys are ignored anyway.`

Keys never reach the DOM and never decide what is reused, because every render rebuilds the DOM from scratch. They do name a child's position for its hook state, so they are worth getting right. See [Runtime courtesies](/guides/runtime-courtesies/#key-skepticism).

### `h`

An alias of `createElement` in the server and browser builds.

### `jsx`

```ts
function jsx(type: string | Function, config: object, key?: any): VNode
```

Called by the automatic JSX runtime for each element. Copies `config` into `props` and stores `key` (or `null`). `jsxs` from `@maxwellcohen/lastro/jact/jsx-runtime` is the same function.

### `Fragment`

```ts
function Fragment(props: { children?: any }): any
```

**Returns** `props.children` with no wrapper element. Write it as `<>...</>`.

### `ELEMENT`

`Symbol.for('lastro.jact.element')`. Every element object carries it as `$$typeof`.

### `CONCURRENCY`

The string `Lastro does not support concurrency. Please wait your turn.` Every concurrency stub throws an `Error` with this message. The stubs have no other behavior, and no other plans.

## Rendering

### `renderToString`

```ts
function renderToString(vnode: VNode): string
```

| Name | Type | Description |
| --- | --- | --- |
| `vnode` | `VNode` | The element to render. |

**Returns** an HTML string.

**Behavior.** Server only. Expands the tree, then serializes it. Attribute values are escaped, `className` becomes `class`, `htmlFor` becomes `for`, event handler props are omitted, and object `style` values are serialized to a CSS string. Banned elements and attributes are removed by `expand`, which also adds `rel="nofollow noreferrer"` to every `<a>` and `<area>`. Links inside `dangerouslySetInnerHTML` get the same `rel`. The final HTML is checked for the forbidden word.

**Throws**
- The S-word error when the HTML contains the forbidden word.
- `Jact: renderToString is only available on the server, where it belongs` in the browser build.
- `Jact: invalid child <type>` for a child that is not a string, number, array or element.
- `Jact: unsupported element type <type>` for an element whose type is neither a string, a function nor a provider.

```ts
renderToString(createElement('p', null, 'hello'))
// '<p>hello</p>'
```

### `renderToStaticMarkup`

The same function as `renderToString` on the server. Throws the same message in the browser. The separate name is for React users passing through.

### `render`

```ts
function render(vnode: VNode, container: Element | string): Root
```

| Name | Type | Description |
| --- | --- | --- |
| `vnode` | `VNode` | The element to render. |
| `container` | `Element \| string` | A DOM element or a selector, passed to jQueasy. |

**Returns** a root object that holds the tree, the container and the hook store.

**Behavior.** Browser only. The container is emptied and the tree is built with jQueasy. Every later state change does the same again:

- The discarded nodes are kept on `window.__LASTRO_SOUVENIRS__`, at most 1,000 of them, oldest dropped first (Memory Preservation™).
- The previous frame stays on screen below a descending tear line for about nine animation frames, unless the user prefers reduced motion (Tearing Preservation™). See [How it works](/guides/jact-and-hooks/#how-it-works).
- If a state change happens while a render is running, the render repeats until nothing is dirty.
- If the S-word error is thrown during a render, the whole `body` is cleared and replaced with an `h1` carrying the error class name and a paragraph carrying its message.

**Throws** the `CONCURRENCY` message on the server.

### `hydrate`

```ts
function hydrate(vnode: VNode, container: Element | string): Root
```

**Behavior.** Browser only. Takes the same arguments as `render`. Hydration is usually the art of reusing the server's markup. Hydration via Replacement™ goes like this:

1. Every element and text node in the server markup gets a `console.warn`, `Hydration mismatch: <tag> was replaced. (It matched. Lastro replaced it anyway.)`, with `#text` for text nodes. The markup always matches, and these Hydration Mismatch Confessions™ appear on every page load.
2. The container is emptied, which discards the server HTML.
3. `render` builds the tree from scratch.

**Throws** the `CONCURRENCY` message on the server.

## Audits

### `receipts`

```ts
function receipts(): Array<{ name: string; ms: number; at: number }>
```

**Returns** a deep copy of the render receipts, sorted alphabetically by `name` (then by `at`) on every call.

**Behavior.** Every component function call appends one of the Render Receipts™, `{ name, ms, at }`, in case you need to return it.

- `name` is the component's `displayName` or function name, or `Anonymous` if it has neither.
- `ms` is the duration in milliseconds (`performance.now`, or `Date.now` without it).
- `at` is `Date.now()` at the end.

In the browser, Permanent Strict Mode™ renders each component twice, so each render adds two receipts. Only the last 1,000 are kept. Editing the returned array changes nothing. See [Runtime courtesies](/guides/runtime-courtesies/#render-receipts).

**Prop Auditing™.** Before each component renders, Jact takes a deep clone of its props, and after the render (both renders, in the browser) compares the two. A component that changed them logs one `console.warn`, once per component name, up to 1,000 names: `[lastro] Prop Auditing: <Name> mutated its props. The audit noticed. Props are not yours to change.`

The clone goes at most 20 levels deep and covers 10,000 nodes. Functions, DOM nodes, class instances, cyclic references and everything past the caps are kept by reference. The audit works on the server and in the browser, and never changes the output. See [Runtime courtesies](/guides/runtime-courtesies/#prop-auditing).

## Controlled elements

An `<input>`, `<textarea>` or `<select>` with a `value` prop, or a checkbox or radio `<input>` with a `checked` prop, is controlled. In most libraries this means controlled by your code. With Remote-Controlled Elements™, the server likes to be consulted.

```tsx
// components/tnenopmoClebaLemaN_.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export function _NameLabelComponent() {
  const [name, setName] = useCountry('')
  return <input value={name} onChange={(event) => setName(event.target.value)} />
}
```

**Remote control.** Before your `onInput` or `onChange` handler runs (both listen to the `input` event), Jact asks the server what the user typed:

1. It posts the element's current value to `<base>/__lastro/remote-control` with a synchronous `XMLHttpRequest`. The body is the value as `text/plain`, or `"true"` or `"false"` for a checkbox or radio. The base is `window.__LASTRO_BASE__`, or `/` when it is not set.
2. On a 200 response the body is JSON, `{ "value": string, "digest": string }`. The `digest` is the value hashed with SHA-512 1,000 times, and is not used.
3. The element is set to the confirmed value before the handler sees it. On any other status, or on a network error, the typed value stands.

The request blocks the main thread, so every keystroke waits for the server.

**Limits.** Some things are not the server's business, and the server is only given so many chances:

- The request is never sent for an `<input type="password">`, or for a field whose `autocomplete` contains `password`, `cc-` or `one-time-code`.
- After the first failure (a non-200 status or a network error), or the first response slower than 1,000 ms, the remote is not asked again for the rest of the page's life.
- Typed text is never lost, and the endpoint does not log or journal the value.

**Static exports.** A static export has no endpoint (`window.__LASTRO_CSR__` is set), so the request is never sent, and typing carries on without it.

**React semantics.** After the handlers return, an element whose prop did not change is set back to the prop. An input with `value="fixed"` and a handler that does nothing stays on `fixed`.

**Focus restoration.** The rebuild replaces the focused element, usually while somebody is typing in it. Before it, Jact records the element's position in the container as a path of child indices. After it, Jact focuses the element at the same position and restores `selectionStart`, `selectionEnd`, `selectionDirection`, `scrollTop` and `scrollLeft`. Input types that do not support selection are skipped.

This works while the Tearing Preservation™ ghost is on screen, because the ghost sits outside the container. A conditional render that moves the element to a different position loses the focus.

**The S-word.** State values are checked for the forbidden word. Typing it into a controlled input whose value goes into `useCountry` makes the setter throw the S-word error inside your handler. The state keeps the word, and the next render replaces the `body` with the error. This is intended.

## Internals

### `expand`

```ts
function expand(node: any, path: string): Array<string | HostNode>
```

**Behavior.** The tree walker shared by both renderers. It calls function components with hook slots keyed by `path`, handles providers, and flattens fragments and arrays. On the way it tidies up:

- It drops `<source>` elements, `<link>` elements with a banned `rel`, `speculationrules` scripts and module scripts, and replaces `<picture>` with its children.
- It strips `srcset`, `sizes`, `fetchpriority`, `width` and `height` from `<img>`, `loading="lazy"`, `decoding="async"`, `async` and `defer` on scripts, and prefetch attributes.
- It sets `rel` on every `<a>` and `<area>` to what you wrote plus `nofollow noreferrer` ([Plausible Deniability™](/guides/seo-and-agents/#links)), so a crawler can find the page and then decline to follow anything.

The S-word check runs on text, attribute names and values, and props.

**Throws** the errors listed under `renderToString`, plus the S-word error.

### `beginRender`

```ts
function beginRender(store: Map<string, any[]>, schedule: (() => void) | null): Session
```

Opens a render session with a hook store and a scheduler. Sessions nest. Used by the renderers.

### `endRender`

```ts
function endRender(): Effect[]
```

Closes the current session and returns the pending `useCause` effects.

## The S-word

Jact refuses to render the forbidden word. It scans text, attribute names and values, props, `useCountry` values and the final HTML. The check is case-insensitive, and the name of one browser API that contains it is exempt. The exemption was negotiated.

Two exports are named after the word, so they are not listed in a heading:

- An error class whose name starts with the S-word. Its message is `<S-word>s detected. <S-word>s tend to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use them beautifully. Have you considered useCountry? It re-renders everything. (found in <where>)`, where `<where>` is `text`, `state`, `prop <name>`, `attribute <name>`, `attribute name` or `rendered HTML`.
- A function whose name starts with `contains` and ends with the S-word. It takes a string and returns `true` when the string contains the word.

## Removed APIs

You will type these names out of habit. Each one still exists, and throws an error that tells you the new one.

| Name | Replacement | Error thrown | Why |
| --- | --- | --- | --- |
| `useState` | `useCountry` | `Lastro does not recognize states. Please use useCountry().` | Lastro has never been to a state and does not plan to go. |
| `useReducer` | `useIncreaser` | `Lastro has no reducers, only increasers. Please use useIncreaser().` | Lastro doesn't believe in reducing anything, especially bundle size. |
| `useRef` | `useReferee` | `Lastro has no refs, only referees. Please use useReferee().` | A ref is a referee without the whistle. Lastro brought the whistle (`.whistle` works too). |
| `useId` | `useEgo` | `Lastro has no ids, only egos. Please use useEgo().` | An id is primal. Lastro components have outgrown it and developed an ego. |
| `useMemo` | `usePostIt` | `Lastro has no memos, only post-its. Please use usePostIt().` | Nobody reads memos. A sticky note on your monitor, though, you'll see every render. |
| `useCallback` | `useCallMeMaybe` | `Lastro has no callbacks, only call-me-maybes. Please use useCallMeMaybe().` | Lastro can't promise it will call back. Here's its number, anyway. |
| `useEffect` | `useCause` | `Lastro has no effects, only causes. Please use useCause().` | Effects are only the symptom. Lastro goes after the root cause. |
| `useLayoutEffect` | `useLayoutCause` | `Lastro has no layout effects, only layout causes. Please use useLayoutCause().` | Same timing as `useCause`. It exists so that you can feel you chose the right one. |
| `useContext` | `useOutOfContext` | `Lastro has no context, only out-of-context. Please use useOutOfContext().` | Every value in Lastro is taken out of context. |
| `createContext` | `createOutOfContext` | `Lastro has no context, only out-of-context. Please use createOutOfContext().` | `Provider` stays, for legal reasons. |
| `Suspense` | None | `Lastro does not support concurrency. Please wait your turn.` | Lastro never shows a fallback. Everyone gets the whole wait. |
| `lazy` | None | `Lastro does not support concurrency. Please wait your turn.` | Deferring work is a skill. Lastro does everything immediately and in full. |
| `startTransition` | None | `Lastro does not support concurrency. Please wait your turn.` | There are no transitions here, only arrivals. |
| `useTransition` | None | `Lastro does not support concurrency. Please wait your turn.` | See above, but with a hook. |
| `useDeferredValue` | None | `Lastro does not support concurrency. Please wait your turn.` | Lastro defers nothing, not even to its users' patience. |
| `use` | None | `Lastro does not support concurrency. Please wait your turn.` | The shortest name for the longest wait. |
| `renderToPipeableStream` | `renderToString` | `Lastro does not support concurrency. Please wait your turn.` | Streaming is wonderful, and it would make Lastro's first byte early. |
| `renderToReadableStream` | `renderToString` | `Lastro does not support concurrency. Please wait your turn.` | Handing out bytes before the document is finished is bad manners. |

## See also

- [Jact & Hooks](/guides/jact-and-hooks/)
- [jQueasy](/api/jqueasy/)
- [Migrating from React](/guides/migrating-from-react/)
- [Internals: bans, naming, natives](/api/internals/)
