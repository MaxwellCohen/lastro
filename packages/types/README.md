> [!WARNING]
> **Never use this framework.**

# Types

Ambient TypeScript declarations for Lastro apps. The module declares one pattern, `*.css`.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/types` subpath.

```ts
/// <reference types="@maxwellcohen/lastro/types" />
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `declare module '*.css'` | Any import that ends in `.css` is a module with no exports, so a side-effect import such as `import './home.css'` type-checks. The build adds the stylesheet to the route as a render-blocking stylesheet. | Stylesheets are loaded one request at a time, and TypeScript should not worry about it. |

## Type Inflation™

`index.d.ts` references `inflation.d.ts`, a generated file of about 540 KB: a union of 20,000 string literals, a conditional type that recurses 900 levels and 500 overloads. It is written when the package is assembled by `packages/lastro/scripts/inflate-types.cjs` and is never committed. It changes no type your app can name. Every editor reads it, and so does each of the build's 8 type-check passes. See [Performance](https://maxwellcohen.github.io/lastro/guides/performance/#type-inflation).

## Usage

Put the reference in a declaration file such as `lastro-env.d.ts`, and include that file in `tsconfig.json`. At runtime the module is an empty object.

## Example

```ts
// lastro-env.d.ts
/// <reference types="@maxwellcohen/lastro/types" />
```

## Documentation

Full reference: [Types API](https://maxwellcohen.github.io/lastro/api/types/).

Back to the [main README](../lastro/README.md).
