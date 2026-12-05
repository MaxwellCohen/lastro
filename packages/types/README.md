> [!WARNING]
> **Never use this framework.**

# Types

*Ambient types, so TypeScript stops asking questions.*

Ambient declarations for Lastro apps. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```ts
/// <reference types="@maxwellcohen/lastro/types" />
```

Put that line in `lastro-env.d.ts` and every Lastro app is in on it.

## What It Declares

| Declaration | What it does | Why |
| --- | --- | --- |
| `declare module '*.css'` | Lets you import CSS files for their side effects. | Stylesheets are loaded one request at a time, and TypeScript should not worry about it. |

The runtime entry (`@maxwellcohen/lastro/types`) exports an empty object, which is the lightest thing in all of Lastro.

---

Back to the [main README](../lastro/README.md).
