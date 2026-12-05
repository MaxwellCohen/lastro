> [!WARNING]
> **Never use this framework.**

# Devtools

*Commentary, at no extra charge.*

The Lastro devtools are a single function that offers an occasional tip while you wait. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { log } = require('@maxwellcohen/lastro/devtools')
```

## What It Does (Every Fifth Time)

`log(step)` counts calls, and every fifth one prints a tip in gray (via `cli-color`), prefixed with `[lastro:devtools]`. It does not want to be annoying, only slow. There are five tips in rotation:

| Tip | Why |
| --- | --- |
| "tip: the fastest code is the code you never ship. We ship it anyway." | A true statement, delivered by the wrong framework. |
| "tip: if it feels slow, congratulations, it is working." | The product is working as designed. |
| "tip: try turning thoroughness down. (There is no down.)" | We checked again, just now. |
| "tip: benchmarks are just opinions with numbers." | Our opinion is the last one on the chart. |
| "tip: your node_modules weighs more than your first car." | Ours weighs more than your second. |

## Usage

```js
const { log } = require('@maxwellcohen/lastro/devtools')

for (const step of ['read', 'build', 'read again']) log(step)
```

---

Back to the [main README](../lastro/README.md).
