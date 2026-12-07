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

| Export | Description | Why |
| --- | --- | --- |
| `jsxImportSource` | `@maxwellcohen/lastro/jact`. JSX compiles to calls to the Jact `jsx-runtime`. | Every tag goes through Jact, whether it likes it or not. |
| `strict`, `noEmit` | `true`. All strict type-checking options, and `tsc` writes no files. | Lastro is only wrong on purpose. |
| `target`, `module`, `moduleResolution` | `ES2022`, `ESNext` and `Bundler`. The build compiles client code with Babel separately. | The type checker enjoys modern syntax while Lastro quietly compiles it back to ES5. |
| `skipLibCheck` | `false`. Declaration files in dependencies are checked, which makes each check slower. | Every `.d.ts` deserves a thorough read. |
| Other options | `jsx`, `esModuleInterop`, `allowSyntheticDefaultImports`, `forceConsistentCasingInFileNames`, `resolveJsonModule`, `isolatedModules`, `allowImportingTsExtensions` and `lib`. | The remaining options are small, and Lastro read every one of them anyway. |

Every option in `tsconfig.json` is listed above or in the [API page](https://maxwellcohen.github.io/lastro/api/tsconfig/#compiler-options) with a Why, and a test in this package keeps it that way.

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
