```ts
/// <reference types="@maxwellcohen/lastro/types" />
```

Ambient TypeScript declarations for Lastro apps. The module declares one pattern, `*.css`.

The `exports` map has a `types` condition that points at `pkg/types/index.d.ts` and a `require` condition that points at a file whose content is `module.exports = {}`. At runtime the module is an empty object. At type-check time it adds one ambient declaration.

## Declarations

```ts
declare module '*.css'
```

Any import that ends in `.css` is a module with no exports, so a side-effect import such as `import './home.css'` type-checks. The build collects the stylesheet into the one global stylesheet that every page links as a render-blocking stylesheet.

## Usage

Create a declaration file that references the package, and include it in `tsconfig.json`. The starter has this file as `lastro-env.d.ts`.

```ts
// lastro-env.d.ts
/// <reference types="@maxwellcohen/lastro/types" />
```

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "include": ["pages", "lastro-env.d.ts"]
}
```

## Troubleshooting

| Symptom | Likely cause | Fix | Why |
| --- | --- | --- | --- |
| `Cannot find module './home.css' or its corresponding type declarations` | The declaration file is not in `include`. | Add `lastro-env.d.ts` to `include`. | Lastro cannot import what TypeScript has not been told exists. |
| `Cannot find module '@maxwellcohen/lastro/types'` | `moduleResolution` is not `Bundler`, so the export map is ignored. | Extend `@maxwellcohen/lastro/tsconfig.json`. | The export map is a map, and Lastro is the only one that insists on reading it. |

## Not included

- JSX types. They come from `jsxImportSource`, which the base tsconfig points at Jact.
- Declarations for `*.png`, `*.svg` or `*.json` imports. Images go through [`____Picture1000WordsComponent`](/api/image/) by URL.
- Hook types. The [Jact](/api/jact/) and [Router](/api/router/) subpaths ship their own types.

## Removed APIs

None.

## See also

- [tsconfig](/api/tsconfig/)
- [Getting Started](/guides/getting-started/)
