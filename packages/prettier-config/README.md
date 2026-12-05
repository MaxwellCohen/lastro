> [!WARNING]
> **Never use this framework.**

# Prettier Config

*No semicolons, single quotes, and not a flicker of ambition.*

The shared Prettier config. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```json
{
  "prettier": "@maxwellcohen/lastro/prettier"
}
```

## What It Sets

| Option | Value | Why |
| --- | --- | --- |
| `semi` | `false` | Lastro takes its time, but it will not take your semicolons. |
| `singleQuote` | `true` | One quote is plenty. |

Everything else is Prettier's default, because Lastro has opinions about names, not about the width of your lines.

---

Back to the [main README](../lastro/README.md).
