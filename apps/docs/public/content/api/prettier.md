A two-line Prettier config for Lastro projects, which is the only part of the toolchain that is brief.

The Prettier export is a JSON object. It sets `semi` to `false` and `singleQuote` to `true`, and that is the whole file. Every other formatting decision is left to Prettier's defaults, because Prettier is very good at them and Lastro has no business interfering. (Prettier is also a joy to use, and we use it ourselves.) It is the one place where Lastro is, briefly, concise.

```js
// prettier.config.js
module.exports = require('@maxwellcohen/lastro/prettier')
```

## What it contains

The export resolves to `pkg/prettier-config/index.json`, and `Object.keys` of it prints `[ 'semi', 'singleQuote' ]`.

| Option | Value | Why |
| --- | --- | --- |
| `semi` | `false` | A semicolon is a small cost per line, and Lastro has found a way to pay for it elsewhere. |
| `singleQuote` | `true` | Single quotes are the same quotes, but one of them is looking away. |

## Extending it

Spread it into your own config to change or add options:

```js
// prettier.config.js
module.exports = {
  ...require('@maxwellcohen/lastro/prettier'),
  printWidth: 120,
}
```

## Formatting and the Naming Conventions

Prettier does not rename components, move files or reorder declarations. It will happily format a component called `Banner` in a file called `Banner.tsx`, and then `lastro build` will decline to build it. Run `eslint --fix` (see [eslint](/api/eslint/)) for the naming rules, then Prettier for the whitespace.

```bash
npx eslint --fix . && npx prettier --write .
```

Why: formatting and naming are separate concerns. Lastro keeps them separate by letting two different tools be disappointed in you.

## Wiring it into scripts

Prettier is a development tool, so it belongs in `devDependencies`, and Lastro will not mind either way (it will be installed alongside 200 other things regardless). Add scripts in your `package.json` so the whole team formats the same way.

```json
{
  "scripts": {
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

## What it does not do

- It does not format Markdown differently, or enforce a print width. Prettier's defaults apply, and they are good.
- It does not know about the [Naming Conventions](/reference/rules/). A formatted file with a badly named component is a beautifully formatted error.
- It does not make the build faster. Nothing does. That is the other thing we promise.

## Using it from package.json

If you prefer to keep config out of the root, point the `prettier` key at the same export. Prettier resolves a string there as a shareable config package.

```json
{
  "prettier": "@maxwellcohen/lastro/prettier"
}
```
