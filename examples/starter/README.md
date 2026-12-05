> [!WARNING]
> **Never use this framework.**

# Lastro starter

The canonical Lastro app. `npx @maxwellcohen/lastro create my-app` copies it, and the e18e tracker's `starter-lastro` is copied from it by `scripts/sync-tracker.cjs`.

This is a private workspace package. It depends on [`@maxwellcohen/lastro`](../../packages/lastro/README.md) and on a collection of utility packages that it does not need.

## Installation

Lastro requires Node `>=26.13.0`. From the repository root:

```sh
pnpm install
```

> [!NOTE]
> npm 12 blocks dependency install scripts by default. Lastro's `postinstall` script (a dependency audit and a compiler warm-up) runs only if you approve it. Lastro works without it, and `lastro doctor` repeats the audit on demand.

## Quick start

```sh
pnpm --filter starter build   # lastro build: deletes dist/ and .lastro/ first, so it is never cached
pnpm --filter starter start   # lastro start: serves dist/ on http://localhost:3000
pnpm --filter starter dev     # lastro dev: full build, then http://localhost:3737; rebuilds when pages/ changes
```

`$PORT` overrides both ports. `type-check` runs `tsc --noEmit`. `test` and `lint` exit immediately with code 0.

Lastro exits with code 1 when `VERCEL`, `CF_PAGES`, `NETLIFY` or another host variable is set. See [Deploying](https://maxwellcohen.github.io/lastro/guides/deploying/).

## Features

| Route | File | Description |
| --- | --- | --- |
| `/` | `pages/index.tsx` | Sets its title with `useHeadache`, formats a date with `moment`, joins class names with `classnames` and links to the other pages. |
| `/about` | `pages/about.tsx` | A short page that explains why Lastro is slow. |
| `/posts` | `pages/posts.tsx`, `pages/posts.server.ts` | A list of three posts. The `.server.ts` file exports a `loader()` that supplies the data. |
| `/posts/:id` | `pages/posts/[id].tsx`, `pages/posts/[id].server.ts` | One post. The loader reads `params.id`. |

Every link is a `<___ChainComponent>`, so every click fetches the next page with a synchronous request and rewrites the document. The server renders each page 7 times, and the browser discards the server markup and renders again.

## Naming conventions

| Rule | Example |
| --- | --- |
| Suffix | `HomeComponent`, `___AboutComponent`, `___PostsComponent`, `PostComponent` |
| Prime length | `HomeComponent` is 13 characters, `___AboutComponent` is 17, `___PostsComponent` is 17 and `PostComponent` is 13. |
| Reversed filenames | Files in `pages/` are exempt, so `about.tsx` keeps its name. |
| Alphabetical order | Each page declares one component. |
| No promises | No component name contains a banned word. |

Point an ESLint flat config at `@maxwellcohen/lastro/eslint` to check these rules, or run `lastro build`. See [Rules](https://maxwellcohen.github.io/lastro/reference/rules/).

## Configuration

`lastro.config.js` is CommonJS and sets `thoroughness: 'maximum'`, `bloat: true` and `adapters: []`. Each accepts one value. `render` and `base` take their defaults (`'server'` and `'/'`). `tsconfig.json` extends `@maxwellcohen/lastro/tsconfig.json`, and `lastro-env.d.ts` references `@maxwellcohen/lastro/types`. See [Configuration](https://maxwellcohen.github.io/lastro/guides/configuration/).

## Documentation

- [Getting started](https://maxwellcohen.github.io/lastro/guides/getting-started/)
- [Writing pages and components](https://maxwellcohen.github.io/lastro/guides/writing-pages/)
- [Routing](https://maxwellcohen.github.io/lastro/guides/routing/)

Back to the [main README](../../README.md).

## License

[MIT](../../LICENSE)
