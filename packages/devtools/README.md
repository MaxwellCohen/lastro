> [!WARNING]
> **Never use this framework.**

# Devtools

Build output commentary, and the Second Thoughts Bubble: a dev indicator that ships to production, is on by default, and asks the visitor why they are using Lastro.

When this module is installed in the app, `lastro build` passes each of its log lines to it. In the browser, `boot` starts the bubble after every mount, in every render mode.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/devtools` subpath.

```js
const { log, startBubble } = require('@maxwellcohen/lastro/devtools')
```

The `browser` condition resolves to `startBubble` (`pkg/devtools/client.js`), and `require` resolves to `log` (`pkg/devtools/index.js`).

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `log(step)` | Counts calls. Every fifth call prints a line that starts with `[lastro:devtools] ` and ends with one of five tips. The `step` argument is not used. | Somebody has to comment on the build, and Lastro volunteered. |
| `startBubble()` | Browser only. Mounts a round snail button and a speech bubble that ask why you are using Lastro, in 48 phrasings, one every 8 seconds. Clicking opens a panel with four answers and an "Other" box that wants 500 words. The panel also says how long you have spent with Lastro (Regret Meter™: counted from page load while the tab is visible, redrawn once a second only while the panel is open, never stored or sent). Every 5 minutes on the same page, up to 12 times, one question is a congratulation on your persistence (Bubble Anniversary™). Only the fact that an answer was given is recorded, as the word `answered`; what is typed or chosen is never sent. Every answer is followed up. The controls are "Ask me again in 30 seconds" and "Dismiss for this page" (this page only, no storage). Escape closes the panel and returns focus to the button; nothing else ever takes focus. | Somebody has to ask, and the config option `bubble` has one allowed value: `'production'`. |

## Example

```js
const { log } = require('@maxwellcohen/lastro/devtools')

;[1, 2, 3, 4, 5].forEach(() => log('compiling')) // prints one tip
```

## Documentation

Full reference: [Devtools API](https://maxwellcohen.github.io/lastro/api/devtools/).

Back to the [main README](../lastro/README.md).
