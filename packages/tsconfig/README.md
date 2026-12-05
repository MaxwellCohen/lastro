> [!WARNING]
> **Never use this framework.**

# tsconfig

A shared `tsconfig.json`. It points the JSX runtime at Jact, turns on `strict` and disables emit.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/tsconfig.json` subpath.

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "include": ["pages", "lastro-env.d.ts"]
}
```

## Exports

| Export | Description |
| --- | --- |
| `jsxImportSource` | `@maxwellcohen/lastro/jact`. JSX compiles to calls to the Jact `jsx-runtime`. |
| `strict`, `noEmit` | `true`. All strict type-checking options, and `tsc` writes no files. |
| `target`, `module`, `moduleResolution` | `ES2022`, `ESNext` and `Bundler`. The build compiles client code with Babel separately. |
| `skipLibCheck` | `false`. Declaration files in dependencies are checked, which makes each check slower. |
| Other options | `jsx`, `esModuleInterop`, `allowSyntheticDefaultImports`, `forceConsistentCasingInFileNames`, `resolveJsonModule`, `isolatedModules`, `allowImportingTsExtensions` and `lib`. |

## Note

When `tsconfig.json` exists, `lastro build` runs `tsc --noEmit` 8 times in a row and stops at the first failing pass.

## Example

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "compilerOptions": { "types": ["node"] },
  "include": ["pages", "lastro-env.d.ts"]
}
```

## Documentation

Full reference: [tsconfig API](https://maxwellcohen.github.io/lastro/api/tsconfig/).

Back to the [main README](../lastro/README.md).
