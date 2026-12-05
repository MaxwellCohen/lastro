```js
// prettier.config.js
module.exports = require('@maxwellcohen/lastro/prettier')
```

A shared Prettier config. The export resolves to `pkg/prettier-config/index.json`.

## Options

`Object.keys` of the config is `[ 'semi', 'singleQuote' ]`. Every other option uses the Prettier default.

| Option | Value | Effect | Why |
| --- | --- | --- | --- |
| `semi` | `false` | No semicolons at the end of statements. | A semicolon is a small cost per line, and Lastro has found a way to pay for it elsewhere. |
| `singleQuote` | `true` | Single quotes for strings. | Single quotes are the same quotes, but one of them is looking away. |

## Extending

Spread the config into your own to change or add options:

```js
// prettier.config.js
module.exports = {
  ...require('@maxwellcohen/lastro/prettier'),
  printWidth: 120,
}
```

Or reference it by name in `package.json`:

```json
{
  "prettier": "@maxwellcohen/lastro/prettier"
}
```

## Interaction with the naming rules

Prettier does not rename components, move files or reorder declarations, so a well-formatted file can still fail `lastro build`. Run ESLint first (see [eslint](/api/eslint/)), then Prettier:

```bash
npx eslint --fix . && npx prettier --write .
```

`eslint --fix` renames components but does not move files or reorder declarations.

## Removed APIs

None.

## See also

- [eslint](/api/eslint/)
- [tsconfig](/api/tsconfig/)
- [Rules](/reference/rules/)
