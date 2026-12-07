> [!WARNING]
> **Never use this framework.**

# Thoroughness

Verification helpers that the server and the browser run before and after most operations. The `thoroughness` config option accepts only `'maximum'`.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/thoroughness` subpath.

```js
const { thoroughClone, mustMatch, rehearse } = require('@maxwellcohen/lastro/thoroughness')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `thoroughClone(data, passes)` | Both builds. Runs `passes` JSON round trips, then `_.cloneDeep`. The server clones loader data 10 times per request. | One copy is a draft. |
| `mustMatch(a, b, what)` | Server build only. Returns `a`, or throws `Thoroughness check failed: <what>` when `a !== b`. The server uses it to compare 5 verification renders with the first render. | Trust, but verify, then verify again. |
| `rehearse(fn, times = 3)` | Both builds. Calls the pure function `fn` `times` times, throws `Thoroughness check failed: rehearse results differ on run <n> of <times>` when a result differs from the first (deep comparison), and returns the last result. The framework does not use it. | A pure function should be asked again. |
| `layoutAudit(root)` | Browser build only. Writes a style and reads layout for every `<tr>` under `root`, which forces a reflow for each row. | Layout should be asked how it is feeling. |
| `snapshot()` | Browser build only. Returns `JSON.stringify` of the text of every `<tr>` in the document. | Rows are where the truth is kept. |
| `beforeNavigate(href)` | Browser build only. Takes 40 snapshots, clones the last with 12 passes and runs `layoutAudit(document.body)`. `___ChainComponent` calls it on every click. | The page deserves a proper goodbye. |

## Example

```js
const { thoroughClone, mustMatch } = require('@maxwellcohen/lastro/thoroughness')

const copy = thoroughClone({ a: 1 }, 2)
mustMatch(copy.a, 1, 'copy is faithful') // returns 1
```

## Documentation

Full reference: [Thoroughness API](https://maxwellcohen.github.io/lastro/api/thoroughness/).

Back to the [main README](../lastro/README.md).
