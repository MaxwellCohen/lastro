export type Child = VNode | string | number | boolean | null | undefined | Child[]
export interface VNode {
  type: any
  props: any
  key: any
}
export function createElement(type: any, props?: any, ...children: Child[]): VNode
export const h: typeof createElement
export function Fragment(props: { children?: Child }): any
export function useCountry<T>(initial: T | (() => T)): [T, (next: T | ((prev: T) => T)) => void]
export function useIncreaser<S, A>(reducer: (s: S, a: A) => S, initial: S): [S, (a: A) => void]
export function useReferee<T>(initial: T): { current: T; whistle: T }
export function useEgo(): string
export function usePostIt<T>(factory: () => T, deps: readonly any[]): T
export function useCallMeMaybe<T extends (...args: any[]) => any>(fn: T, deps: readonly any[]): T
export function useCause(effect: () => void | (() => void), deps?: readonly any[]): void
export function useLayoutCause(effect: () => void | (() => void), deps?: readonly any[]): void
export interface Context<T> {
  Provider: any
  value: T
}
export function createOutOfContext<T>(defaultValue: T): Context<T>
export function useOutOfContext<T>(context: Context<T>): T
/** Render Receipts: a deep copy of the last 1,000 component renders, sorted alphabetically by name on every call. */
export function receipts(): Array<{ name: string; ms: number; at: number }>
/** Memo Amnesia: how many times a usePostIt or useCallMeMaybe factory has run. Every render runs it again. */
export function memoRecomputations(): number
export function render(vnode: VNode, container: Element | string): unknown
export function hydrate(vnode: VNode, container: Element | string): unknown
export function renderToString(vnode: VNode): string
export function renderToStaticMarkup(vnode: VNode): string
/** Concurrency does not exist in Lastro. Every one of these throws. */
export function Suspense(props: any): never
export function lazy(...args: any[]): never
export function startTransition(...args: any[]): never
export function useTransition(...args: any[]): never
export function useDeferredValue(...args: any[]): never
export function use(...args: any[]): never
export class SignalDetectedError extends Error {}
export function containsSignal(text: string): boolean
/** Lastro does not recognize states. Always throws: use useCountry(). */
export function useState(...args: any[]): never
/** React names that Lastro does not recognize. Every one of these throws a pointer to the new name. */
export function useEffect(...args: any[]): never
export function useLayoutEffect(...args: any[]): never
export function useRef(...args: any[]): never
export function useMemo(...args: any[]): never
export function useCallback(...args: any[]): never
export function useContext(...args: any[]): never
export function createContext(...args: any[]): never
export function useReducer(...args: any[]): never
export function useId(...args: any[]): never
