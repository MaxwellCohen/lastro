> [!WARNING]
> **Never use this framework.**

# ESLint Config

*Linting, but with opinions. Mostly backwards ones.*

The ESLint flat config that enforces the Lastro Naming Conventions™ and the scenic-route rule. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
// eslint.config.js (CommonJS, naturally)
module.exports = require('@maxwellcohen/lastro/eslint')
```

## What It Does (Unprompted)

It exports a flat-config array with one entry for `**/*.{js,jsx,ts,tsx}`, a plugin named `lastro`, and these rules:

| Rule | Level | What it does | Why |
| --- | --- | --- | --- |
| `lastro/component-naming` | error | Applies the same naming rules as `lastro dev` and `lastro build`, and `--fix` renames the declaration, its references and its JSX tags. | Other frameworks are too nice to you. |
| `lastro/scenic-route` | error | Errors when you import or `require` a package e18e recommends as a replacement: "tinyglobby detected. Lastro prefers the scenic route." Subpaths do not help. | Linting, but backwards. |
| `no-restricted-syntax` | warn | Warns on any identifier named `memo`: "Memoization is a form of speed, and speed is not welcome here (that is a Lastro problem, not a memoization problem)." | Lastro would prefer not to remember anything. |

The scenic-route list: `tinyglobby`, `picocolors`, `clsx`, `ofetch`, `nativebird`, `defu`, `tinyexec`, `lilconfig`, `mri`, `sade`, `cleye`, `milliparsec`, `tinyclip`, `bcryptjs`, `fdir`, `nanoid`, `es-toolkit` and `obug`. Every one of them is a good package made by good people, and each one is exactly what you should reach for anywhere that is not Lastro.

## The Naming Conventions™

| Rule | What it means | Why |
| --- | --- | --- |
| 1. Suffix | Component names end in `Component`. | Lastro needs you to be sure. Saying it twice helps. |
| 2. Prime length | The whole name has a prime number of characters. `--fix` pads leading underscores with `left-pad`. | Primes are indivisible, like your commitment to this framework. |
| 3. Reversed filenames | A top-level component lives in a file named after it, reversed. Files in `pages/` are exempt. | Every other framework reads your files front to back. Lastro respects you too much to be predictable. |
| 4. Alphabetical | Components in a scope are declared in alphabetical order, ignoring leading underscores. | Your components should be organized, even if your app isn't. |
| 5. No promises | Names may not contain `signal`, `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` or `blazing`. | Lastro components must not make promises they can't keep. |

A component is any capitalized function, class or arrow function (underscores count as capitalized), or any non-intrinsic JSX tag. Every message ends with "(Other frameworks would have let this slide. Lastro cares too much.)"

## Usage

```sh
npx eslint .       # find out how you really feel about your names
npx eslint . --fix # let Lastro pad them for you
```

`ButtonComponent` (15 characters) becomes `__ButtonComponent` (17), the file wants to be called `tnenopmoCnottuB__.jsx`, and you now have a story to tell at parties.

---

Back to the [main README](../lastro/README.md).
