Open the browser console, click once and compare the messages with the [summary](#summary). Check the server terminal for work marked server-side. A render receipt means Jact rendered something. Keep it in case you need to return the page.

Lastro's runtime packages perform eight checks that nothing asked for. Each one is bounded, logs through `console` and leaves the rendered DOM alone. The bounds are below, and they are generous.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- Familiarity with [Jact & Hooks](/guides/jact-and-hooks/).

## Summary

| Feature | Package | Server or browser | Cap | Why |
| --- | --- | --- | --- | --- |
| [Prop Auditing™](#prop-auditing) | Jact | Both | 20 levels, 10,000 nodes per component, one warning per component name (1,000 names) | Props are borrowed. |
| [Render Receipts™](#render-receipts) | Jact | Both | Last 1,000 renders | Every render deserves proof. |
| [Key Skepticism™](#key-skepticism) | Jact | Both | One warning per parent (1,000 parents) | Keys are sorted, warned about, and ignored. |
| [Memo Amnesia™](#memo-amnesia) | Jact | Both | None. A counter. | Remembering is a form of speed. |
| [Selector Second Guess™](#selector-second-guess) | jQueasy | Browser | 50 logged differences | The first answer is always suspicious. |
| [Chain Hesitation™](#chain-hesitation) | Router | Browser | 300 ms per navigation | It might have been a mistake. |
| [Alt Appraisal™](#alt-appraisal) | Image | Both | 100 lines per page load or server process | Words are counted so that nobody has to. |
| [Head Roll Call™](#head-roll-call) | Head | Browser | 50 roll calls per page | Attendance is taken after every `useHeadache`. |

None of these changes the HTML or the DOM that a page renders. None of them sends anything anywhere. Output goes only to the browser console or, on the server, to the process's console.

## Prop Auditing

Before each component function runs, Jact deep-clones its props. After the function has run (after both runs, in the browser, because of [Permanent Strict Mode™](/guides/jact-and-hooks/)), it compares the props with the clone. A component that changed its props logs one `console.warn`:

```text
[lastro] Prop Auditing: Rude mutated its props. The audit noticed. Props are not yours to change.
```

| Rule | Value |
| --- | --- |
| Depth | 20 levels. Deeper values are kept by reference and not compared. |
| Nodes | 10,000 objects and arrays per component render. The rest are kept by reference. |
| Skipped | Functions, DOM nodes, class instances, cyclic references. |
| Warnings | One per component name, for the first 1,000 names. The name is `displayName`, the function name or `Anonymous`. |
| Cost | One clone and one comparison per component render, on the server and in the browser. |
| Output | Unchanged. The mutation still happens. |

A prop whose getter throws is not audited. It has enough problems.

## Render Receipts

Every component function call appends `{ name, ms, at }` to a list. `ms` is the duration (`performance.now`, or `Date.now` where it is missing) and `at` is `Date.now()` when the call ended. The list keeps the last 1,000 receipts. Because of Permanent Strict Mode™, a browser render of one component adds two. Every render is billed twice.

```tsx
// pages/tickets.tsx
import { receipts } from '@maxwellcohen/lastro/jact'

export default function _TicketsComponent() {
  return <p>{receipts().length} renders on record.</p>
}
```

| Property | Value |
| --- | --- |
| Cap | 1,000 receipts. The oldest are dropped first. |
| `receipts()` | Returns a deep copy, sorted alphabetically by `name` (then by `at`) on every call. Changing the copy changes nothing. |
| Server | One list per process, shared by every request. |
| Browser | One list per page load. A `___ChainComponent` navigation starts a new one. |

## Key Skepticism

When a list of sibling elements has `key` props, Jact collects them and sorts them on every render to look for duplicates. A duplicate logs one `console.warn` per parent:

```text
[lastro] Key Skepticism: duplicate key "a" among the children at r.0/c. Keys are ignored anyway.
```

Keys are then ignored. They are never written to the DOM, and they never decide which element is reused, because every render rebuilds the whole DOM anyway. Reordering a list cannot make anything faster or slower. The one thing a key still does is name a child's position for its hook state, which is how it worked before.

| Rule | Value |
| --- | --- |
| Check | Sort of the keys of each sibling array, on every render. |
| Warnings | One per parent path, for the first 1,000 parents. |
| Output | Unchanged. |

## Memo Amnesia

`usePostIt` and `useCallMeMaybe` used to remember. They no longer do. The factory runs on every render, whatever the dependencies are. The new result is stored only on the first render and when a dependency has changed. While the dependencies are equal, the earlier result is returned, so the value keeps its identity and code that relies on it stays correct.

| Case | Behavior |
| --- | --- |
| First render | The factory runs. The result is stored. |
| Same dependencies | The factory runs. The result is discarded. The earlier result is returned. |
| Changed dependencies | The factory runs. The result is stored and returned. |
| No `deps` | The factory runs. The result is stored and returned. |
| Counter | `memoRecomputations()` counts every factory run since the module loaded. It has no cap and does not reset. |

Keep a factory free of side effects. It runs on every render, and twice per render in the browser. It is a factory in the sense that it manufactures the same problem repeatedly.

## Selector Second Guess

Every `$(selector)` with a selector string runs the selector engine twice and compares the two result lists element by element. The first result is used. The two can differ only if the DOM changes while the selection runs. A difference is counted and logged:

```text
jQueasy: second guess differs for .item (3 then 2 elements). The first answer was used.
```

| Rule | Value |
| --- | --- |
| Applies to | `$('...')` with a selector. Markup (`$('<div>')`), elements, functions and wrappers are not selected, so they are not second-guessed. |
| Count | Differences counted by `$.secondGuesses()`. No cap. |
| Logged | The first 50 differences, with `console.warn`. |
| Cost | Every selection costs twice as much. |

The second guess is not looking for a bug. It is looking for company.

## Chain Hesitation

A click on a `___ChainComponent` waits 300 ms before it navigates, in case it was a mistake. While it waits, the link has `aria-busy="true"` and `cursor: progress`. When the wait ends, both are put back and the navigation runs, as before.

| Case | Behavior |
| --- | --- |
| Plain click or Enter, same origin | Waits 300 ms, then navigates. |
| Second click while waiting | Navigates at once. The timer is cancelled. |
| Meta, ctrl, shift or alt click | Not intercepted, not delayed. |
| Middle click | Not intercepted, not delayed. |
| `target="_blank"` or any `target` | Not intercepted, not delayed. |
| Cross-origin link | Not intercepted, not delayed. |
| Click whose handler called `preventDefault()` | Not intercepted, not delayed. |
| `prefers-reduced-motion` | The same. The wait moves nothing. |
| Hidden tab | The same. The click was the user's. |
| Static export | The same. |

The pre-navigation audit and your `onClick` run at click time, before the wait. The link is never removed, hidden or covered. Code that waits for a navigation, such as a test, must wait at least 300 ms more. The hesitation cannot be configured away. A second click skips the wait.

## Alt Appraisal

Each render of `____Picture1000WordsComponent` counts the words in `alt` and logs one line with `console.info`:

```text
Lastro: alt text appraised at 6 words. It is noted.
```

A one-word alt gets `It is a start.` The count splits on runs of whitespace. The appraisal is never a warning, however short or long the alt is, and the `<img>` is the same as without it. A six-word alt and a one-word alt both ship.

| Rule | Value |
| --- | --- |
| Empty or whitespace-only `alt` | Silent. A decorative image is respected. |
| Missing or non-string `alt` | Silent. |
| Cap | 100 lines per page load, or per server process. |
| Server | Logs on every render, and a server request renders 7 times, so one request can appraise the same image seven times. The cap is shared. |

## Head Roll Call

After every `useHeadache` update in the browser, the head package reads back every element in `<head>` through jQueasy and logs one line with `console.info`:

```text
Lastro: head roll call 1, 4 elements present: meta charset=utf-8; title; meta name=description; link rel=stylesheet href=/a.css
```

For each element it prints the tag and any of `name`, `property`, `rel`, `charset`, `http-equiv`, `href` and `src`. Nothing in the head is changed.

| Rule | Value |
| --- | --- |
| Cap | 50 roll calls per page load. Later updates are not called. |
| Server | None. The server only checks the bans. |
| Cost | One selection of `head > *` per update, which jQueasy answers twice (Selector Second Guess™). |

## Next steps

- [Performance](/guides/performance/): every feature, in one table.
- [Jact and hooks](/guides/jact-and-hooks/): the hooks that Memo Amnesia™ and Key Skepticism™ apply to.
- [Routing](/guides/routing/): the link that hesitates.
- [Testing](/guides/testing/): tests that click links now wait.

## See also

- [Jact API](/api/jact/)
- [jQueasy API](/api/jqueasy/)
- [Router API](/api/router/)
- [Image API](/api/image/)
- [Head API](/api/head/)
- [Performance](/guides/performance/)
