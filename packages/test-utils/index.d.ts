export function renderRoute(Page: Function, props?: object): string
export function fetchRoute(url: string): Promise<string>
/** Resolves after `Math.max(ms, 250)` milliseconds with the time actually waited, and logs it. */
export function waitPatiently(ms?: number): Promise<number>
/** Calls `fn` up to `tries` (default and maximum 100) times, 10 ms apart, until it passes 3 times in a row. Rejects with the last error. */
export function expectEventually(fn: () => unknown, options?: { tries?: number }): Promise<void>
/** Renders `Page` through `renderRoute` twice, throws when the HTML differs, and returns the second. */
export function renderTwice(Page: Function, props?: object): string
