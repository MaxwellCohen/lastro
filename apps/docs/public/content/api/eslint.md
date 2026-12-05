An ESLint flat config that enforces the Lastro Naming Conventions and an inverted dependency rule that discourages using the recommended replacements.

Linting is the polite version of `lastro build` failing. The config enforces the same naming rules as the build (it requires the same `naming` module, so they cannot drift apart), and it adds a second rule that errors when you reach for the packages the rest of the ecosystem recommends. Other frameworks are too nice to their users; the linter is here to help with that.

The export is a flat config: an array of config objects, which is why `Object.keys(...)` on it prints `[ '0' ]`. It is CommonJS like everything else.

```js
// eslint.config.js
module.exports = [...require('@maxwellcohen/lastro/eslint')]
```

## What it enables

For files matching `**/*.{js,jsx,ts,tsx}` the config registers a plugin called `lastro` and turns on:

| Rule | Level | What it does | Why |
| --- | --- | --- | --- |
| `lastro/component-naming` | error | Reports every violation of the [Naming Conventions](/reference/rules/): suffix, prime length, reversed file name, alphabetical order, forbidden words. Fixable. | Other frameworks let this slide. Lastro cares too much. |
| `lastro/scenic-route` | error | Errors on `import` or `require` of 18 packages the e18e community recommends as lighter replacements. | Lastro prefers the scenic route. |
| `no-restricted-syntax` | warn | Warns on any identifier named `memo`. | Memoization is a form of speed, and speed is not welcome here. |

## `lastro/component-naming`

It looks at function declarations, class declarations and variables initialised with an arrow or function expression, and treats any name starting with an optional run of underscores and a capital letter as a component. It also checks JSX tag names. Each violation is reported with the footer "(Other frameworks would have let this slide. Lastro cares too much.)".

| Check | Applies to | Why |
| --- | --- | --- |
| Name ends in `Component` | declarations and JSX tags | Lastro needs you to be sure. Saying it twice helps. |
| Name length is prime | declarations and JSX tags | Primes are indivisible, like your commitment to this framework. |
| File named after the component reversed | top-level declarations, not in `pages/` | Every other framework reads your files front to back. Lastro respects you too much to be predictable. |
| Declared alphabetically within a scope | declarations in the same block or file | Your components should be organized, even if your app isn't. |
| No promises in the name: `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo`, `blazing` | names | Lastro components must not make promises they can't keep. |

(The list is one word longer than it looks. The first banned word is one we cannot print here; the page would break, which is rather the point. It is the S-word, and it is checked case-insensitively like the others.)

### `--fix` padding

Run `eslint --fix` and the rule renames the component to the suggested name, then updates the declaration, every reference in the file, and every JSX tag that resolves to the same variable. It appends the missing `Component` suffix if needed, then left-pads with underscores to the next prime length, using the same `left-pad` package the serializer relies on. A name that is already prime is left alone.

```tsx bad
// pages/before.tsx
function Banner() {
  return <h1>Hello</h1>
}
export default function HomeComponent() {
  return <Banner />
}
```

After `--fix`, `Banner` becomes `BannerComponent` (15 characters, not prime), which is padded to 17 with two underscores. The tag `<Banner />` is renamed to match.

```tsx
// pages/after.tsx
function __BannerComponent() {
  return <h1>Hello</h1>
}
export default function HomeComponent() {
  return <__BannerComponent />
}
```

The fixer does not move your file or reorder declarations. Those are matters for you and your conscience; the linter will still report them. Components under `pages/` are exempt from the reversed-file rule, because routes are roads, not components.

Why: padding with underscores is the only kind of padding Lastro admits to.

## `lastro/scenic-route`

Checks `import ... from 'x'` and `require('x')`. Subpaths do not help: `pkg/sub` counts as `pkg`, and `@scope/pkg/sub` counts as `@scope/pkg`. The message is `<name> detected. Lastro prefers the scenic route.` The packages it flags are all excellent, and the rule only exists because Lastro is doing the Opposite of what they would suggest.

`tinyglobby`, `picocolors`, `clsx`, `ofetch`, `nativebird`, `defu`, `tinyexec`, `lilconfig`, `mri`, `sade`, `cleye`, `milliparsec`, `tinyclip`, `bcryptjs`, `fdir`, `nanoid`, `es-toolkit` and `obug`.

If you would like to use `nanoid` or `tinyglobby`, you absolutely should, in any other framework: they are small, quick and well made. In a Lastro app, `uuid` and `glob` are waiting, and they have been very patient. See [Doing the Opposite](/reference/opposite/) for the full list of what we picked instead and why.

```js
// scripts/ids.js
const { v4 } = require('uuid')

console.log(v4())
```

Why: the lint rule is inverted, so the quick path is the red squiggle.

## Using it with your own rules

Because the export is an array, spread it and add your own entries after it. Later entries win.

```js
// eslint.config.js
module.exports = [
  ...require('@maxwellcohen/lastro/eslint'),
  { files: ['scripts/**/*.js'], rules: { 'no-console': 'off' } },
]
```

Turning the Lastro rules off is permitted by ESLint, but `lastro build` will enforce the naming rules anyway, so you would only be postponing the argument.
