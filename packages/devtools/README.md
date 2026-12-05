> [!WARNING]
> **Never use this framework.**

# Devtools

Build output commentary. When this module is installed in the app, `lastro build` passes each of its log lines to it.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/devtools` subpath.

```js
const { log } = require('@maxwellcohen/lastro/devtools')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `log(step)` | Counts calls. Every fifth call prints a line that starts with `[lastro:devtools] ` and ends with one of five tips. The `step` argument is not used. | Somebody has to comment on the build, and Lastro volunteered. |

## Example

```js
const { log } = require('@maxwellcohen/lastro/devtools')

;[1, 2, 3, 4, 5].forEach(() => log('compiling')) // prints one tip
```

## Documentation

Full reference: [Devtools API](https://maxwellcohen.github.io/lastro/api/devtools/).

Back to the [main README](../lastro/README.md).
