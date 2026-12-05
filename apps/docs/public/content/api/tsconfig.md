```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "include": ["pages", "lastro-env.d.ts"]
}
```

A shared `tsconfig.json`. It points the JSX runtime at Jact, turns on `strict`, and disables emit. The export resolves to `pkg/tsconfig/tsconfig.json` and has one top-level key, `compilerOptions`.

The starter uses this setup. Add `types` to `compilerOptions` if your app needs Node types.

## Compiler options

| Option | Value | Effect |
| --- | --- | --- |
| `target` | `ES2022` | Syntax level for the type checker. The build compiles client code with Babel separately. |
| `module` | `ESNext` | Controls how TypeScript reads imports. The build converts them to CommonJS. |
| `moduleResolution` | `Bundler` | Resolves `@maxwellcohen/lastro/*` subpaths through the package `exports` map. |
| `jsx` | `react-jsx` | Automatic JSX runtime. |
| `jsxImportSource` | `@maxwellcohen/lastro/jact` | JSX is compiled to calls to Jact's `jsx-runtime`. |
| `strict` | `true` | All strict type-checking options. |
| `noEmit` | `true` | `tsc` writes no files. |
| `esModuleInterop` | `true` | Default imports of CommonJS modules type-check. |
| `allowSyntheticDefaultImports` | `true` | Same, for type declarations. |
| `skipLibCheck` | `false` | Declaration files in dependencies are checked, which makes each check slower. |
| `forceConsistentCasingInFileNames` | `true` | File names must be written with consistent case. |
| `resolveJsonModule` | `true` | JSON files can be imported. |
| `isolatedModules` | `true` | Each file must compile without information from other files. |
| `allowImportingTsExtensions` | `true` | Imports may include `.ts` and `.tsx`. Requires `noEmit`. |
| `lib` | `ES2022`, `DOM`, `DOM.Iterable` | Types for the server and the browser. |

## Type checking

```bash
npx tsc --noEmit
```

When `tsconfig.json` exists, `lastro build` runs `tsc --noEmit -p <root>` 8 times in a row. The build stops at the first failing pass with `Type-check pass <i>/8 failed:` followed by the compiler output. Running `tsc` yourself adds one more check.

## Overriding options

Options in your own `tsconfig.json` override the inherited ones. Keep `noEmit` on, because Lastro does not use `tsc` for output.

## Removed APIs

None.

## See also

- [types](/api/types/)
- [Jact](/api/jact/)
- [Getting Started](/guides/getting-started/)
