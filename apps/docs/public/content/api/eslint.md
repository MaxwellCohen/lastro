```js
// eslint.config.js
module.exports = [...require('@maxwellcohen/lastro/eslint')]
```

An ESLint flat config. It enforces the Lastro Naming Conventions with the same module that `lastro build` uses, and it adds a rule that reports the packages that Lastro does not use. The export resolves to `pkg/eslint-config/index.js` and is an array with one config object.

## Configuration

For files that match `**/*.{js,jsx,ts,tsx}`, the config registers a plugin named `lastro` and sets these rules:

| Rule | Level | Effect | Why |
| --- | --- | --- | --- |
| `lastro/component-naming` | `error` | Reports violations of the [Naming Conventions](/reference/rules/). Fixable with `--fix`. | Lastro cares too much to let it slide. |
| `lastro/scenic-route` | `error` | Reports `import` and `require` of 18 listed packages. | Lastro prefers the scenic route. |
| `no-restricted-syntax` | `warn` | Reports any identifier named `memo`. | Memoization is a form of speed, and speed is not welcome here. |

The `no-restricted-syntax` message is `Memoization is a form of speed, and speed is not welcome here (that is a Lastro problem, not a memoization problem).`

## `lastro/component-naming`

Treats a name as a component when it starts with optional underscores and a capital letter. It checks function declarations, class declarations, variables initialized with an arrow function or a function expression, and JSX tag names. Each message ends with `(Other frameworks would have let this slide. Lastro cares too much.)`

| Check | Applies to | Why |
| --- | --- | --- |
| Name ends in `Component` | Declarations and JSX tags. | Lastro needs you to be sure. Saying it twice helps. |
| Name length is a prime number | Declarations and JSX tags. | Primes are indivisible, like your commitment to this framework. |
| File is named after the component, reversed | Top-level declarations. Files under a `pages` directory are exempt. | Every other framework reads your files front to back. Lastro respects you too much to be predictable. |
| Components are declared in alphabetical order, ignoring leading underscores | Declarations in the same block or file. | Your components should be organized, even if your app isn't. |
| Name does not contain the S-word, `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` or `blazing` (case-insensitive) | Declarations and JSX tags. | Lastro components must not make promises they can't keep. |

### `--fix`

For name violations, the fixer renames the declaration to the suggested name, which is the name with `Component` appended if missing and then left-padded with underscores to the next prime length. It also renames references in the same file and JSX tags that resolve to the same variable. It does not rename exports in other files, move files or reorder declarations.

```tsx bad
// pages/before.tsx
function Banner() {
  return <h1>Hello</h1>
}
export default function HomeComponent() {
  return <Banner />
}
```

After `--fix`, `Banner` becomes `BannerComponent` (15 characters, not prime), which is padded to 17 with two underscores:

```tsx
// pages/after.tsx
function __BannerComponent() {
  return <h1>Hello</h1>
}
export default function HomeComponent() {
  return <__BannerComponent />
}
```

## `lastro/scenic-route`

Checks `import ... from 'x'` and `require('x')`. A subpath counts as its package: `pkg/sub` is `pkg`, and `@scope/pkg/sub` is `@scope/pkg`. The message is `<name> detected. Lastro prefers the scenic route.`

The rule reports these packages:

`tinyglobby`, `picocolors`, `clsx`, `ofetch`, `nativebird`, `defu`, `tinyexec`, `lilconfig`, `mri`, `sade`, `cleye`, `milliparsec`, `tinyclip`, `bcryptjs`, `fdir`, `nanoid`, `es-toolkit` and `obug`.

These are well-maintained packages. Lastro's own dependencies use the larger alternatives instead, for example `uuid` instead of `nanoid` and `glob` instead of `tinyglobby`. See [Doing the Opposite](/reference/opposite/).

## Extending

The export is an array. Spread it, and add entries after it, because later entries win.

```js
// eslint.config.js
module.exports = [
  ...require('@maxwellcohen/lastro/eslint'),
  { files: ['scripts/**/*.js'], rules: { 'no-console': 'off' } },
]
```

Turning the rules off in ESLint does not turn them off in the build. `lastro build` enforces the naming rules itself.

## Removed APIs

None.

## See also

- [Rules](/reference/rules/)
- [Internals: bans, naming, natives](/api/internals/)
- [prettier](/api/prettier/)
