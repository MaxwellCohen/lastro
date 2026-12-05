> [!WARNING]
> **Never use this framework.**

# tsconfig

*A TypeScript config to extend, for strictness without speed.*

The shared `tsconfig` for Lastro apps. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```json
{
  "extends": "@maxwellcohen/lastro/tsconfig.json",
  "compilerOptions": { "types": ["node"] },
  "include": ["pages", "lastro-env.d.ts"]
}
```

## What It Sets

| Option | Value | Why |
| --- | --- | --- |
| `jsx` / `jsxImportSource` | `react-jsx` / `@maxwellcohen/lastro/jact` | JSX goes to Jact, which is the only one that will have it. |
| `strict` | `true` | Lastro is slow, not careless. |
| `noEmit` | `true` | Babel does the emitting. TypeScript only checks, and `lastro build` has it check several times. |
| `target` / `lib` | `ES2022` / `ES2022`, `DOM`, `DOM.Iterable` | Modern types in, ES5 out. We contain multitudes. |
| `module` / `moduleResolution` | `ESNext` / `Bundler` | Only the type-checker sees this setting. Lastro's sources stay CommonJS. |
| `skipLibCheck` | `false` | Every `.d.ts` deserves a thorough read. |
| `isolatedModules`, `esModuleInterop`, `allowSyntheticDefaultImports`, `allowImportingTsExtensions`, `resolveJsonModule`, `forceConsistentCasingInFileNames` | `true` | Settings that keep your imports honest. |

Run `pnpm type-check` in an app to feel it work.

---

Back to the [main README](../lastro/README.md).
