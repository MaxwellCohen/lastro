Open DevTools, inspect `<body>` and watch `data-lastro-now` change while you sit perfectly still. Switch tabs and come back. The clock pauses while you're away, and the console reports your absence. Your website has started taking attendance.

After the page has mounted, the browser keeps working. Lastro starts eight background features, one after the other, from `boot.js`. None of them delays the first paint, hides content, changes a pixel or sends anything off the page. They just keep the tab busy, in case it was thinking of resting. An idle tab starts getting ideas.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- A browser with the DevTools console open, if you want to watch.

## Summary

| Feature | What it does | Why |
| --- | --- | --- |
| [Polling Clock™](#polling-clock) | Writes the time to `<body>` every millisecond. | A page that knows the time can be sure of it. |
| [Idle Refusal™](#idle-refusal) | Spends every idle period on arithmetic. | The browser offered free time. Lastro took all of it. |
| [Worker Committee™](#worker-committee) | Eight Web Workers each send 256 KB of text per second. | Someone should be sending something. |
| [Mutation Auditing™](#mutation-auditing) | Serializes the whole document after every batch of changes. | Nothing should change in the DOM without a full inventory. |
| [Second Opinion™](#second-opinion) | Fetches every script, stylesheet and image twice more and compares sizes. | The first answer might have been a fluke. |
| [Resize Vigilance™](#resize-vigilance) | Measures every element each time its size changes. | An element might have grown since the last callback. |
| [Console Narration™](#console-narration) | Prints a report to the console every 10 seconds. | Work nobody sees is work nobody believes. |
| [Visibility Guilt™](#visibility-guilt) | Tells the console how long you were away. | Lastro noticed. |

## Rules for all eight

| Detail | What happens | Why |
| --- | --- | --- |
| Start | After `mount()`, in `boot.js`, through `startBrowserThoroughness()`. | First content is never delayed. |
| Failure | Boot mounts the page first. Every other feature is started after it, each in its own `try`/`catch`. A feature that fails or is unsupported (`ResizeObserver`, `MutationObserver`, `requestIdleCallback`, `Worker`, `Blob`, `URL.createObjectURL`, `sendBeacon`, `crypto.subtle`, `TextEncoder`, `localStorage` in private mode, `matchMedia`, `document.fonts`, the canvas favicon, `fetch`) is skipped quietly. It never stops boot or the others. | Slowing a tab down is no excuse for crashing it. |
| Feature probes | The probes of browser APIs still run, after mount, and their answers are still ignored. Every probe is guarded with `typeof`, so a missing API such as `Notification` or `SharedWorker` is `undefined`. | The question is asked politely. It used to throw in Firefox and Safari before the page was interactive. |
| Start delay | [Second Opinion™](#second-opinion) starts 5 seconds after the page is interactive, and not at all with save-data or a 2G connection. See [the one courtesy](#the-one-courtesy). | Slowness should come from Lastro rather than the cell tower. |
| Hidden tab | Every feature stops while `document.hidden` is true and resumes when it is false. Time spent hidden is not made up. | Nobody is looking. |
| Reduced motion | No feature moves anything on screen, so `prefers-reduced-motion` changes nothing. | There is no motion to reduce. |
| Network | Only [Second Opinion™](#second-opinion) makes requests, and only to the app's own origin. | Nothing leaves the app. |
| Static export | Identical to a server build. No endpoint is needed. A `404` is logged and skipped. | A static export is still a site. |
| Caps | Every feature has one, in the sections below. | Some timers are cleared. No observer is disconnected. |

## Polling Clock

Every 1 ms, the page sets `data-lastro-now` on `<body>` to `Date.now()`. Changing an attribute makes the browser invalidate style. Nothing selects on the attribute and nothing reads it.

| Detail | Value |
| --- | --- |
| What | `setInterval(fn, 1)` writing `data-lastro-now` on `<body>`. |
| Cap | 600,000 writes, which is 10 minutes of visible time. Then the timer is cleared. |
| Hidden tab | The timer is cleared and starts again when the tab is visible. |
| Reduced motion | Unchanged. No pixel moves. |
| Static export | Unchanged. |
| Why | The browser's own clock is not trusted. |

## Idle Refusal

The page asks for an idle period with `requestIdleCallback`. When it gets one, it does arithmetic until the deadline, then asks for the next. The browser never reaches idle. Without `requestIdleCallback`, the same loop runs on `setTimeout` in chunks of 8 ms.

Input is let in. Between chunks the page asks `navigator.scheduling.isInputPending()` when it exists, and stops working at once if the answer is yes.

| Detail | Value |
| --- | --- |
| What | A `requestIdleCallback` loop that uses the whole deadline. |
| Cap | 1,200 idle periods. |
| Hidden tab | Not scheduled while hidden. Scheduled again on return. |
| Reduced motion | Unchanged. |
| Static export | Unchanged. |
| Why | A browser with nothing to do might do something else. |

## Worker Committee

The page creates 8 Web Workers from a `Blob` URL. Once a second, each worker sends the page a string of 262,144 characters. The page reads its `length` and drops it. The Blob URL is revoked as soon as the workers exist.

| Detail | Value |
| --- | --- |
| What | 8 workers, 1 message each per second, 262,144 characters each. |
| Cap | 600 messages per worker. |
| Hidden tab | The page posts `pause` to every worker. It posts `resume` on return. |
| Reduced motion | Unchanged. |
| Static export | Unchanged. |
| `pagehide` | Every worker is terminated. |
| Missing or blocked | Without `Worker` or `Blob`, or when a Content Security Policy refuses `blob:` workers, the error is caught and one line is logged. A worker that fails to load ends the committee. |
| Why | Cross-thread communication should be exercised. The threads are not consulted. |

## Mutation Auditing

A `MutationObserver` watches the whole document: children, attributes, text and subtrees. For each batch it reads `document.documentElement.outerHTML`, measures it, and logs one line to the Lastro log, such as `mutation audit 3: 2 changes, document is 18432 characters`.

The audit cannot observe itself. The Lastro logger only appends to an array in memory and never touches the DOM. The [Polling Clock™](#polling-clock) does change the DOM, so the audit has work all the time, up to its cap.

| Detail | Value |
| --- | --- |
| What | `outerHTML` serialization per mutation batch. |
| Cap | 10 audits per second, and 1,000 per page. Batches over the cap are dropped. |
| Hidden tab | Batches are dropped. |
| Reduced motion | Unchanged. |
| Static export | Unchanged. |
| Why | Measuring the whole document is the surest way to know it is still there. |

## Second Opinion

Five seconds after the page is interactive, the page collects every `<script src>`, `<link rel="stylesheet">` and `<img src>` it already has. For each URL, one at a time, it fetches the file twice with `cache: 'reload'` and compares the two byte lengths. A difference is logged, such as `second opinion: https://example.test/a.css was 5 bytes, then 7`. A response that is not `2xx` is logged with its status and skipped.

| Detail | Value |
| --- | --- |
| What | Two `fetch(url, { cache: 'reload' })` calls per URL, in sequence. |
| Cap | 300 URLs per page. Duplicates and fragments are collapsed. |
| Origin | Same origin only. Other origins and `data:` URLs are not fetched. |
| Hidden tab | The queue waits and continues on return. |
| Save-data and 2G | Never runs when `navigator.connection.saveData` is true or the effective connection type is `2g` or `slow-2g`. |
| Reduced motion | Unchanged. |
| Static export | Works. A `404` is logged and the queue moves on. |
| Why | The server said so once. It should say so again. |

This is not prefetching. Nothing is kept. It is asking the same question twice because the first answer arrived too quickly to be trusted. See [Due diligence](/guides/performance/#due-diligence) for the same idea applied to routes.

### The one courtesy

Lastro extends one courtesy. The three background re-downloads, Second Opinion™, [Due Diligence™](/guides/performance/#due-diligence) and [Font Completeness™](/guides/performance/#font-completeness), do not run when the visitor has asked the browser to save data (`navigator.connection.saveData`) or is on a 2G connection (`2g` or `slow-2g`). When they do run, they start only after the page has been interactive for 5 seconds (`afterInteractive`, 5,000 ms). Everything else is as thorough as before. See [Performance](/guides/performance/#the-one-courtesy).

## Resize Vigilance

A `ResizeObserver` is attached to `<body>` and every element in it. Each callback calls `getBoundingClientRect()` on every target in the batch. The observer fires once for each element at start, so a page with 800 elements is measured 800 times before anything resizes.

| Detail | Value |
| --- | --- |
| What | One `ResizeObserver`, many targets, `getBoundingClientRect()` per entry. |
| Cap | 5,000 elements. Elements added after boot are not enrolled. |
| Hidden tab | Callbacks do nothing. |
| Reduced motion | Unchanged. |
| Static export | Unchanged. |
| Why | An element's size is worth knowing twice. |

## Console Narration

Every 10 seconds, the page calls `console.group`, prints the environment from `collectEnv()` with `console.table` (language, platform, hardware concurrency, window size, number of table rows), and then prints one line per feature above that did anything since the last report. When nothing did, it admits as much and notes its own surprise. Then `console.groupEnd`.

| Detail | Value |
| --- | --- |
| What | `console.group`, `console.table`, `console.log`. |
| Cap | 100 reports, which is about 16 minutes. Then the timer is cleared. |
| Hidden tab | No report is printed, and none is made up. |
| Reduced motion | Unchanged. |
| Static export | Unchanged. |
| Data | Console only. Nothing is written to the page or sent anywhere. |
| Why | A busy tab that does not file a report looks suspiciously like an idle one. |

## Visibility Guilt

When a hidden tab becomes visible, the page calls `console.info` once: `Lastro: you were away for 1 minute 30 seconds. Lastro waited.` There is no overlay, no banner and no sound. The [Second Thoughts Bubble™](/api/devtools/) is the on-page one. This one is console only.

| Detail | Value |
| --- | --- |
| What | One `console.info` line per return. |
| Cap | 100 lines per page. |
| Hidden tab | This is the feature that watches for it. |
| Reduced motion | Unchanged. |
| Static export | Unchanged. |
| Why | You left. Lastro noticed. |

## Next steps

- [Performance](/guides/performance/): the rest of what the browser does, and what the server does.
- [Server hospitality](/guides/server-hospitality/): what `lastro start` adds to every page.
- [Internals](/api/internals/#window-globals-storage-and-dom): `data-lastro-now` and the client files.
- [Telemetry](/api/telemetry/): the other things the page keeps track of.
