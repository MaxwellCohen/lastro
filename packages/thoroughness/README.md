> [!WARNING]
> **Never use this framework.**

# Thoroughness

*Repeats work until we are sure it was done.*

Lastro's thoroughness helpers: deep clones, consistency checks and Pre-Navigation Thoroughness. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { thoroughClone, mustMatch } = require('@maxwellcohen/lastro/thoroughness') // server
// The "browser" condition adds layoutAudit, snapshot and beforeNavigate.
```

## What It Does (Twice, At Least)

| Export | Where | What it does | Why |
| --- | --- | --- | --- |
| `thoroughClone(data, passes)` | server, browser | JSON round-trips `data` `passes` times, then `lodash.cloneDeep`s the result. | One copy is a draft. |
| `mustMatch(a, b, what)` | server | Returns `a` if `a === b`, otherwise throws `Thoroughness check failed: <what>`. | Trust, but verify, then verify again. |
| `snapshot()` | browser | Collects the text of every table row on the page as JSON. | Rows are where the truth is kept. |
| `layoutAudit(root)` | browser | Writes to every `tr`'s style and reads its layout one row at a time, forcing a reflow each time. | Layout should be asked how it is feeling. |
| `beforeNavigate(href)` | browser | Pre-Navigation Thoroughness: takes 40 snapshots, clones the last one 12 times, then runs the layout audit on `document.body`. Called by `<___ChainComponent>` before every click. | The page deserves a proper goodbye. |

This is the engine behind the `thoroughness: 'maximum'` setting in `lastro.config.js`. There is no lower setting; we looked.

## Usage

```js
const { thoroughClone, mustMatch } = require('@maxwellcohen/lastro/thoroughness')

const copy = thoroughClone({ page: 'home' }, 5)
mustMatch(copy.page, 'home', 'the page is still home')
```

---

Back to the [main README](../lastro/README.md).
