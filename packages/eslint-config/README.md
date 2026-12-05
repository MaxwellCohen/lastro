> [!WARNING]
> **Never use this framework.**

# ESLint config

An ESLint flat config. It enforces the Lastro Naming Conventions with the same module that `lastro build` uses, and it reports the packages that Lastro does not use.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/eslint` subpath.

```js
module.exports = [...require('@maxwellcohen/lastro/eslint')]
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| Config array | One config object for `**/*.{js,jsx,ts,tsx}`. It registers a `lastro` plugin and sets the rules below. | Lastro believes in supervision, so it brought its own. |
| `lastro/component-naming` | Error. Reports violations of the Naming Conventions. Fixable with `--fix`, which renames the declaration and its references to the next prime length. It does not move files or reorder declarations. | Lastro cares too much to let a name slide. |
| `lastro/scenic-route` | Error. Reports `import` and `require` of `tinyglobby`, `picocolors`, `clsx`, `ofetch`, `nativebird`, `defu`, `tinyexec`, `lilconfig`, `mri`, `sade`, `cleye`, `milliparsec`, `tinyclip`, `bcryptjs`, `fdir`, `nanoid`, `es-toolkit` and `obug`. | Linting, but backwards. |
| `no-restricted-syntax` | Warning. Reports any identifier named `memo`. | Lastro would prefer not to remember anything. |

## Note

Turning the rules off in ESLint does not turn them off in the build. `lastro build` enforces the naming rules itself.

## Example

```js
// eslint.config.js
module.exports = [
  ...require('@maxwellcohen/lastro/eslint'),
  { files: ['scripts/**/*.js'], rules: { 'no-console': 'off' } },
]
```

## Documentation

Full reference: [ESLint config API](https://maxwellcohen.github.io/lastro/api/eslint/).

Back to the [main README](../lastro/README.md).
