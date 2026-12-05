Ambient TypeScript declarations for Lastro apps. They are very short, which makes this the least thorough page in the reference.

The `./types` export has two entry points: a `types` condition that points at an `index.d.ts`, and a `require` condition that points at a JavaScript file whose entire content is `module.exports = {}`. So at runtime the module is an empty object (`Object.keys` prints `[]`), and at type-check time it contributes one ambient module declaration. There are no named exports to document, which is a first for this reference and possibly the only time Lastro has been brief.

## What it declares

```ts
// lastro-env.d.ts
declare module '*.css'
```

That is the whole contents. It tells TypeScript that any import ending in `.css` is a module with no exports, so a side-effect import such as `import './home.css'` type-checks. Lastro then loads the stylesheet the way it loads everything: in the head, as a render-blocking resource.

## Using it

Reference it from a declaration file in your project, then include that file from `tsconfig.json`. The [starter](/guides/getting-started/) does this with `lastro-env.d.ts`.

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

See [tsconfig](/api/tsconfig/) for what the base config sets. Types for the hooks, components and head helpers ship with their own subpaths (for example, [`/jact`](/api/jact/) and [`/router`](/api/router/)); this entry covers only the ambient extras.

## Why so small

Why: other type packages declare hundreds of things. Lastro declares one, and then thoroughly declares it again whenever you run the type checker.

## Troubleshooting

| Symptom | Likely cause | Why |
| --- | --- | --- |
| `Cannot find module './home.css' or its corresponding type declarations` | The declaration file is not in your `include`. | Lastro cannot import what TypeScript has not been told exists. |
| `Cannot find module '@maxwellcohen/lastro/types'` | `moduleResolution` is not `Bundler`, so the export map is ignored. | The export map is a map, and some resolvers refuse to read maps. |
| Nothing at runtime | That is correct: the `require` entry is an empty object. | Empty by design, and by temperament. |

## Shorthand for the impatient

Lastro does not have impatient users, but if one arrived, the whole setup is two files and takes about as long as reading this sentence.

```bash
echo '/// <reference types="@maxwellcohen/lastro/types" />' > lastro-env.d.ts
```

Then add `lastro-env.d.ts` to the `include` array of your `tsconfig.json`. That is the entire integration, which is why it is documented at such length.

## What is deliberately missing

- No global JSX namespace augmentation. JSX types come from the `jsxImportSource` in the base tsconfig, which points at Jact.
- No `*.png`, `*.svg` or `*.json` module declarations. Images go through [`Picture1000WordsComponent`](/api/image/) by URL, because Lastro would not dream of bundling an asset on your behalf.
- No hook stubs. The old React names (`useState` and friends) are runtime stubs that throw a pointer to the new name, and the types for them live with [Jact](/api/jact/).

Why: a types package is only as thorough as the things it admits exist.
