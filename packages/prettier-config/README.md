> [!WARNING]
> **Never use this framework.**

# Prettier config

A shared Prettier config. Every other option uses the Prettier default.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/prettier` subpath.

```js
module.exports = require('@maxwellcohen/lastro/prettier')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `semi` | `false`: no semicolons at the end of statements. | Lastro takes its time, but it will not take your semicolons. |
| `singleQuote` | `true`: single quotes for strings. | One quote is plenty. |

## `explain`

```js
const { explain } = require('@maxwellcohen/lastro/prettier/explain')
```

| Export | Description | Why |
| --- | --- | --- |
| `explain(options?)` | Returns an array with one deadpan sentence per option, in key order. Without an argument it describes this config. Unknown options get a sentence that says Lastro has no opinion. Formatting output is not affected. | The config is two lines. It deserves a longer explanation. |

## Note

Prettier does not rename components, move files or reorder declarations, so a well-formatted file can still fail `lastro build`. Run ESLint first, then Prettier.

## Example

```js
// prettier.config.js
module.exports = {
  ...require('@maxwellcohen/lastro/prettier'),
  printWidth: 120,
}
```

## Documentation

Full reference: [Prettier config API](https://maxwellcohen.github.io/lastro/api/prettier/).

Back to the [main README](../lastro/README.md).
