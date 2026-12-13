Save this as `eslint.config.js` in the app root. Run `pnpm exec lastro lint` to check pages and shared components. If `BadgeComponent` fails, try `___BadgeComponent`. Those three underscores take the name from 14 characters to 17 and the linter from furious to indifferent.

```js
// eslint.config.js
module.exports = [...require('@maxwellcohen/lastro/eslint')]
```

An ESLint flat config. It enforces the Lastro Naming Conventions with the same module that `lastro build` uses, so the two cannot disagree, and if they ever did, the build would still win. It also reports the packages that Lastro does not use, and adds four rules about restraint (see [Tooling discipline](/guides/tooling-discipline/)). The export resolves to `pkg/eslint-config/index.js` and is an array with one config object. One is enough.

## Configuration

For files that match `**/*.{js,jsx,ts,tsx}`, the config registers a plugin named `lastro` and sets these rules:

| Rule | Level | Effect | Why |
| --- | --- | --- | --- |
| `lastro/component-naming` | `error` | Reports violations of the [Naming Conventions](/reference/rules/). Fixable with `--fix`. | The same rules the build applies, arriving before the build does. |
| `lastro/scenic-route` | `error` | Reports `import` and `require` of 18 listed packages. | Lastro prefers the scenic route. |
| `lastro/no-fast-names` | `error` | Reports names that suggest speed. | A name is a promise. |
| `lastro/apologise-for-todo` | `error` | Reports `TODO`, `FIXME` and `HACK` comments without the word `sorry`. Fixable with `--fix`. | Unfinished work comes with manners. |
| `lastro/one-exclamation` | `error` | Reports every `!` after the first in the strings, templates and JSX text of a file. | Enthusiasm is rationed. |
| `lastro/explain-yourself` | `warn` | Reports exported functions without a comment of at least 5 words. | Nothing here is obvious. |
| `no-restricted-syntax` | `warn` | Reports any identifier named `memo`. | A remembered answer is work nobody did. |

The `no-restricted-syntax` message is `Memoization is a form of speed, and speed is not welcome here (that is a Lastro problem, not a memoization problem).` The parenthetical is there so nobody has to wonder whether their cache is at fault. Their cache is fine.

## `lastro/component-naming`

Treats a name as a component when it starts with optional underscores and a capital letter. It checks function declarations, class declarations, variables initialized with an arrow function or a function expression, and JSX tag names. It reads names the way a person does, and then judges them. Each message ends with `(The code works. The name is the problem.)`

| Check | Applies to | Why |
| --- | --- | --- |
| Name ends in `Component` | Declarations and JSX tags. | Lastro needs you to be sure. Saying it twice helps. |
| Name length is a prime number | Declarations and JSX tags. | Primes are indivisible, like your commitment to this framework. |
| File is named after the component, reversed | Top-level declarations. Files under a `pages` directory are exempt. | Every other framework reads your files front to back. Lastro respects you too much to be predictable. |
| Components are declared in alphabetical order, ignoring leading underscores | Declarations in the same block or file. | Your components should be organized, even if your app isn't. |
| Name does not contain the S-word, `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` or `blazing` (case-insensitive) | Declarations and JSX tags. | Lastro components must not make promises they can't keep. |

### `--fix`

For name violations, the fixer renames the declaration to the suggested name, which is the name with `Component` appended if missing and then left-padded with underscores to the next prime length. It also renames references in the same file and JSX tags that resolve to the same variable. It does not rename exports in other files, move files or reorder declarations. The underscores are load-bearing.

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

These are well-maintained packages. Lastro's own dependencies use the larger alternatives instead, for example `uuid` instead of `nanoid` and `glob` instead of `tinyglobby`. A smaller dependency would install faster, and that is the objection. See [Doing the Opposite](/reference/opposite/).

## `lastro/no-fast-names`

Reports an identifier, property key or file name that has a part equal to `fast`, `quick`, `speed`, `turbo`, `rapid`, `instant` or a form of `optimize` or `optimise` (case-insensitive). Names are split at case changes, digits and punctuation. The message is `` `quickSort` suggests speed. Lastro does not. ``

It checks declarations, parameters, aliased and default imports, object literal keys, class members, TypeScript type names and the file name. It does not check strings, comments, JSX text, member access, destructured keys or imported names that are used as they are. It has no fix. See [Speed Suspicion™](/guides/tooling-discipline/#speed-suspicion).

## `lastro/apologise-for-todo`

Reports a comment that contains `TODO`, `FIXME` or `HACK` as a whole word in capitals and does not contain `sorry` in any letter case. `--fix` appends `, sorry` to the comment text. See [Apology Requirement™](/guides/tooling-discipline/#apology-requirement).

## `lastro/one-exclamation`

Counts each `!` character in string literals, in the text of template literals and in JSX text. The first is free. Each literal that holds a later one is reported with `Enthusiasm is rationed.` Operators such as `!==` and `!x` are not counted. See [Enthusiasm Rationing™](/guides/tooling-discipline/#enthusiasm-rationing).

## `lastro/explain-yourself`

A warning. Reports an exported function that has no comment of at least 5 words directly above its export statement. It understands `export function`, exported arrow functions, `export default`, `export { name }`, `module.exports = ...`, `module.exports.name = ...`, `exports.name = ...` and `module.exports = { name }`. It has no fix. See [Self-Explanation™](/guides/tooling-discipline/#self-explanation).

## Extending

Spread the export and add entries after it, because later entries win.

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
