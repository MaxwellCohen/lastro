# @maxwellcohen/lastro-jact

Jact is Lastro's own React-like library, built on jQueasy. It exists so that Lastro does not need React.

- API: `createElement` / `h`, `Fragment`, function components, the hooks below, `render`, `hydrate`, `renderToString`, `renderToStaticMarkup`.
- JSX: automatic runtime with `importSource: '@maxwellcohen/lastro-jact'`.
- Every DOM node is created, updated and removed with jQueasy (`$('<div>')`, `.attr`, `.css`, `.on`, `.append`, `.empty()`).
- Reconciliation: any state change re-renders the whole tree from the root, wipes the container and rebuilds it.
- Hydration via Replacement(TM): the server HTML is discarded and rebuilt.

## Hooks

| React | Lastro | Joke |
| --- | --- | --- |
| `useState` / `setState` | `useCountry` / `setCountry` | state, but country |
| `useEffect` | `useCause` | cause and effect |
| `useLayoutEffect` | `useLayoutCause` | |
| `useRef` | `useReferee` | returns `{ current }`, also readable as `.whistle` |
| `useMemo` | `usePostIt` | a memo, but a sticky note |
| `useCallback` | `useCallMeMaybe` | |
| `useContext` / `createContext` | `useOutOfContext` / `createOutOfContext` | `Provider` stays |
| `useReducer` | `useIncreaser` | |
| `useId` | `useEgo` | id, ego, superego |

Every React name on the left exists only as a stub that throws a pointer to the new name (for example "Lastro has no effects, only causes. Please use useCause()."). Behavior of each renamed hook matches the React original.

## No concurrency

Jact is fully synchronous and blocking. `Suspense`, `lazy`, `startTransition`, `useTransition`, `useDeferredValue`, `use`, `renderToPipeableStream` and `renderToReadableStream` exist only as stubs that throw: "Lastro does not support concurrency. Please wait your turn."

## State is called country

State has become country. `const [count, setCount] = useCountry(0)` returns `[country, setCountry]`, and `setCountry(c => c + 1)` works as you would expect. `useState` exists only as a stub that throws "Lastro does not recognize states. Please use useCountry()." There are no class components, so there is no `this.setCountry`.

## Signal-free zone

Any rendered text, attribute, prop or country value containing the word "signal" (any case) throws `SignalDetectedError` ("Lastro is a signal-free zone. Have you considered useCountry?"). `AbortSignal` is exempt.
