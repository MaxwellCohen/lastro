A shared tsconfig.json for Lastro apps. It points the JSX runtime at Jact, turns on strict, and declines to emit anything.

The `./tsconfig.json` export is a plain JSON file that you extend from your own `tsconfig.json`. It has one top-level key, `compilerOptions`, so a call to `Object.keys` on it prints `[ 'compilerOptions' ]`. The export is a file, not a function, so there are no `###` exports below; there are options.

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "compilerOptions": { "types": ["node"] },
  "include": ["pages", "lastro-env.d.ts"]
}
```

Save that as `tsconfig.json` at the root of your app. This is exactly what the starter does.

## Compiler options

| Option | Value | Why |
| --- | --- | --- |
| `target` | `ES2022` | Lastro compiles to ES5 for the browser later, thoroughly, so the type checker may enjoy the modern syntax. |
| `module` | `ESNext` | TypeScript only checks types here. `lastro build` turns your imports into CommonJS itself. |
| `moduleResolution` | `Bundler` | Resolves `@maxwellcohen/lastro/*` subpaths through the package export map, which is the whole point of having one. |
| `jsx` | `react-jsx` | Selects the automatic JSX runtime. The word "react" here is a TypeScript setting name, and we respect it. |
| `jsxImportSource` | `@maxwellcohen/lastro/jact` | Routes every JSX tag through Jact's `jsx-runtime`. |
| `strict` | `true` | Lastro is only wrong on purpose. |
| `noEmit` | `true` | The type checker never writes files. The build does that, slowly, and in its own time. |
| `esModuleInterop` | `true` | Lets default imports of CommonJS modules type-check, which is nearly all of them. |
| `allowSyntheticDefaultImports` | `true` | Same courtesy, applied to the types. |
| `skipLibCheck` | `false` | Every declaration file gets checked. All of them. Every time. |
| `forceConsistentCasingInFileNames` | `true` | `tnenopmoCnottuB.tsx` is a precise name and deserves precise typing. |
| `resolveJsonModule` | `true` | Allows `require`-style JSON imports to type-check. |
| `isolatedModules` | `true` | Each file must make sense alone, which is more than most of us can say. |
| `allowImportingTsExtensions` | `true` | Permits `.ts` and `.tsx` extensions in import paths (it relies on `noEmit` being set). |
| `lib` | `ES2022`, `DOM`, `DOM.Iterable` | Types for both the server and the browser, because Lastro runs in both and trusts neither. |

## Ambient types

Pair the config with the ambient declarations from [types](/api/types/). The starter keeps a `lastro-env.d.ts` file in the project, and includes it, so that CSS side-effect imports type-check.

## Type-checking

```bash
npx tsc --noEmit
```

Lastro's build also type-checks your project, more than once, as part of its commitment to thoroughness. Running `tsc` yourself is therefore a way to be slow in two places.

## Overriding options

Your own `tsconfig.json` wins over anything inherited, so you can tighten or loosen the base. The base already turns on `strict`, so most projects only add `types` and `include`. Remember that `noEmit` stays on unless you override it, and that Lastro does not use `tsc` for output anyway.

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "compilerOptions": { "types": ["node"], "noUncheckedIndexedAccess": true },
  "include": ["pages", "components", "lastro-env.d.ts"]
}
```

## Why `module` is `ESNext` in a CommonJS framework

Lastro is CommonJS-only in what it ships and in what it runs: config and scripts use `require`, and the build compiles your TSX to CommonJS. The `ESNext` here only controls how TypeScript reads the syntax of your source files (the starter's pages use `import` and `export default`, which the build converts). It is a type-checker setting, and the type checker never emits anything. If this feels like a contradiction, it is a very thorough one.
