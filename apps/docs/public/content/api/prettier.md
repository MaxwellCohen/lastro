The Prettier config that Lastro shares with your app. It has two options. Put this file beside `package.json` so your editor can pick up the same single quotes and omitted semicolons as Lastro. Run `pnpm exec lastro format` to check the result. It will tell you exactly what to change and then stand there.

```js
// prettier.config.js
module.exports = require('@maxwellcohen/lastro/prettier')
```

A shared Prettier config. The export resolves to `pkg/prettier-config/index.json`, which is short enough to read in one sitting.

## Options

`Object.keys` of the config is `[ 'semi', 'singleQuote' ]`. Every other option uses the Prettier default, a decision Lastro made by not making one.

| Option | Value | Effect | Why |
| --- | --- | --- | --- |
| `semi` | `false` | No semicolons at the end of statements. | A semicolon is a small cost per line, and Lastro has found a way to pay for it elsewhere. |
| `singleQuote` | `true` | Single quotes for strings. | Half the ink for the same string. We regret the efficiency. |

## `explain`

```js
const { explain } = require('@maxwellcohen/lastro/prettier/explain')
```

```ts
function explain(options?: Record<string, unknown>): string[]
```

| Name | Type | Description |
| --- | --- | --- |
| `options` | `object` | The options to describe. Default: the shared config. |

**Returns** an array with one sentence per option, in key order. Each sentence names the option and its value, then gives the reason. For `semi` it is `` `semi` is `false`. No semicolons end a statement, because Lastro takes its time but will not take your semicolons. `` An option without a known reason gets `Lastro has no opinion about this option, and is concerned about that.`

**Behavior.** Pure and synchronous. It reads no files and does not change what Prettier prints, so the explanation is the entire product. It is a separate module, so `require('@maxwellcohen/lastro/prettier')` is still the plain config object. See [Prettier Sincerity™](/guides/tooling-discipline/#prettier-sincerity).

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
