Lastro starts the bubble for you. If you're calling these helpers yourself, use the first import in a build script and the second in browser code. The two departments share a mailbox and have never met.

```ts
import { log } from '@maxwellcohen/lastro/devtools' // Node
```

```ts
import { startBubble } from '@maxwellcohen/lastro/devtools' // browser
```

Build output commentary, and the Second Thoughts Bubble™. When this module is installed in the app, `lastro build` passes each of its log lines to `log`. In the browser, Lastro calls `startBubble` after every mount.

The package `exports` map resolves this subpath to `pkg/devtools/client.js` for the `browser` condition and to `pkg/devtools/index.js` for `require`. The browser build has `startBubble` only, and the Node build has `log` only.

## Exports

| Export | Runs in | Description | Why |
| --- | --- | --- | --- |
| `log(step)` | Node | Prints a tip on every fifth call. | Four silent calls out of five is restraint. |
| `startBubble()` | Browser | Mounts the Second Thoughts Bubble™. | The build gets tips. The visitors get questions. |

### `startBubble`

```ts
function startBubble(): void
```

**Returns** nothing.

**Behavior.** Appends a bubble to `document.body`, outside the `#__lastro` container, so Jact re-renders do not remove it. It watches them from there. Calling it again while the bubble exists does nothing, which the bubble takes as a sign of doubt. It is ON in production by default and in every render mode: `boot` calls it after `mount` for server builds and for static exports (`--csr`). The `bubble` [config option](/api/config/) accepts only `'production'`, so it cannot be turned off.

The bubble has these parts:

| Part | Behavior | Why |
| --- | --- | --- |
| Button | A round button with the snail, fixed at the bottom right. It pulses gently, and does not under `prefers-reduced-motion`. Its z-index is below the Tearing Preservation ghost. | A dev indicator needs a corner to live in. |
| Speech bubble | Asks why you are using Lastro. The phrasing changes every 8 seconds, and a phrasing is not repeated until all 48 have been used. The rotation pauses while the bubble or panel has focus or the pointer is over it, and after dismissal. | Asking once would be a form. Asking forever is a relationship. |
| Panel | Opens when the button or the speech bubble is clicked. It is a `role="dialog"` with `aria-modal="false"`, labelled by the current question, with four multiple-choice answers and an "Other" box that asks for at least 500 words. It follows its button in DOM order, and CSS keeps it visually above. Both toggle buttons carry `aria-expanded`. `Escape` closes it and returns focus to the bubble button, only if focus was inside the bubble. The question holds still while the panel is open. The small print reads `Only the fact that you answered is recorded. What you type is not sent, not stored and not read. The bubble returns on the next page, which is the joke.` | Four options cover everyone, and the box covers the rest. |
| Answering | Records only the fixed word `answered`, says thank you and asks a follow-up in different words. The four choices change too. The survey does not end. | Feedback is a loop. |
| Regret Meter™ | A line in the panel: `Time spent with Lastro: 4 minutes 12 seconds`. It counts seconds from page load, adds 1 each second while the tab is visible, and is redrawn once a second only while the panel is open. It stores nothing and sends nothing, and the panel says so. | You should know. |
| Bubble Anniversary™ | Every 300 counted seconds the next question is one of 10 congratulations on persistence, such as `Five minutes. You are still here. Why are you using Lastro?`, at most 12 per page. An open or snoozed bubble asks it later. It takes no focus, makes no sound and has no animation. | Staying is an achievement. |
| Ask me again in 30 seconds | It hides the panel and the speech bubble, and both return 30 seconds later with a new phrasing. | A snooze is not a "never". |
| Dismiss for this page | A permanent button in the panel. It hides the bubble for the current page only, and uses no storage. The bubble is back on the next page load. It cannot be turned off. | The survey has no ending, only a change of address. |

Both additions are described, with their caps, in [Tooling discipline](/guides/tooling-discipline/#regret-meter). The count pauses while `document.hidden` is true, and nothing in either addition is recorded.

Answering records only the fixed word `answered`, as the telemetry mark `bubble` with the detail `answered`, through `record` from [telemetry](/api/telemetry/). Nothing a visitor typed or chose is sent: the "Other" text is not sent, not stored and not read. Nobody learns why you are using Lastro, and the bubble does not mind. It asks anyway.

The bubble moves focus only when `Escape` closes the panel while focus is inside the bubble, and then only to the bubble's own button. It has no focus trap, so [controlled inputs](/api/jact/) keep their focus. It uses no heading element, so it does not compete with the page's own. Its colors follow `prefers-color-scheme` and the `data-theme` attribute, and it fits a 360px screen.

```js
// Called for you by boot(). Calling it yourself is allowed and does nothing.
const { startBubble } = require('@maxwellcohen/lastro/devtools')
startBubble()
```

> [!NOTE]
> A `___ChainComponent` navigation rewrites the document, so the bubble starts again on the next boot, with a new phrasing.

### `log`

```ts
function log(step: string): void
```

| Name | Type | Description |
| --- | --- | --- |
| `step` | `string` | The build message. It is not used. |

**Returns** nothing.

**Behavior.** Counts calls. Every fifth call prints a line that starts with `[lastro:devtools] ` and ends with one of five tips, in a rotating order that starts at the second tip. The other calls print nothing. The first tip arrives on the twenty-fifth call. The tips are:

- `tip: the fastest code is the code you never ship. We ship it anyway.`
- `tip: if it feels slow, congratulations, it is working.`
- `tip: try turning thoroughness down. (There is no down.)`
- `tip: benchmarks are just opinions with numbers.`
- `tip: your node_modules weighs more than your first car.`

`lastro build` loads `@maxwellcohen/lastro/devtools` from the app on its first log line. If the module cannot be loaded, the build continues without it and does not stop to investigate.

## Removed APIs

None.

## See also

- [CLI Commands](/api/cli/)
- [Config Options](/api/config/)
