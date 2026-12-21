The TypeScript config that Lastro apps extend, and a reason for each of its 15 options. Save this as `tsconfig.json` in the app root. If you add a sibling `components/` directory, include it too so TypeScript checks even the components you haven't imported yet. Lastro believes in grading the rough drafts.

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "include": ["pages", "lastro-env.d.ts"]
}
```

A shared `tsconfig.json`. It points the JSX runtime at Jact, turns on `strict`, and disables emit. The export resolves to `pkg/tsconfig/tsconfig.json` and has one top-level key, `compilerOptions`. The rest of the file is braces.

The starter uses this setup. Add `types` to `compilerOptions` if your app needs Node types.

## Compiler options

| Option | Value | Effect | Why |
| --- | --- | --- | --- |
| `target` | `ES2022` | Syntax level for the type checker. The build compiles client code with Babel separately. | Lastro compiles to ES5 for the browser later, thoroughly, so the type checker may enjoy the modern syntax. |
| `module` | `ESNext` | Controls how TypeScript reads imports. The build converts them to CommonJS. | TypeScript checks the types. Babel writes the CommonJS. Neither asks to see the other's work. |
| `moduleResolution` | `Bundler` | Resolves `@maxwellcohen/lastro/*` subpaths through the package `exports` map. | Lastro follows the map, and never stops to ask for directions. |
| `jsx` | `react-jsx` | Automatic JSX runtime. | TypeScript requires the word "react" here. Lastro has written it down once. |
| `jsxImportSource` | `@maxwellcohen/lastro/jact` | JSX is compiled to calls to Jact's `jsx-runtime`. | Every tag reports to Jact first. |
| `strict` | `true` | All strict type-checking options. | Lastro is only wrong on purpose. |
| `noEmit` | `true` | `tsc` writes no files. | Babel needs the work. |
| `esModuleInterop` | `true` | Default imports of CommonJS modules type-check. | Lastro's dependencies are mostly CommonJS, and so are its friends. |
| `allowSyntheticDefaultImports` | `true` | Same, for type declarations. | The same courtesy, extended to the types. |
| `skipLibCheck` | `false` | Declaration files in dependencies are checked, which makes each check slower. | Every declaration file gets checked, including the generated ambient types Lastro put there for this purpose. |
| `forceConsistentCasingInFileNames` | `true` | File names must be written with consistent case. | `tnenopmoCnottuB.tsx` is a precise name and deserves precise typing. |
| `resolveJsonModule` | `true` | JSON files can be imported. | Some of the largest files in `node_modules` are JSON. It would be a pity to miss them. |
| `isolatedModules` | `true` | Each file must compile without information from other files. | Each file must make sense alone, which is more than most of us can say. |
| `allowImportingTsExtensions` | `true` | Imports may include `.ts` and `.tsx`. Requires `noEmit`. | The file says what it is. The import says it again. |
| `lib` | `ES2022`, `DOM`, `DOM.Iterable` | Types for the server and the browser. | Lastro runs in both and trusts neither. |

The `tsconfig` package has a test that reads this table, the README and `tsconfig.json`, and fails when an option is missing from either page. See [Option Disclosure™](/guides/tooling-discipline/#option-disclosure).

## Type checking

```bash
npx tsc --noEmit
```

When `tsconfig.json` exists, `lastro build` runs `tsc --noEmit -p <root>` 8 times in a row. The build stops at the first failing pass with `Type-check pass <i>/8 failed:` followed by the compiler output. Running `tsc` yourself adds one more check, and does not count toward the 8.

## Overriding options

Options in your own `tsconfig.json` override the inherited ones. Keep `noEmit` on, because Lastro does not use `tsc` for output.

## Removed APIs

None.

## See also

- [types](/api/types/)
- [Jact](/api/jact/)
- [Getting Started](/guides/getting-started/)
