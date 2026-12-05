> [!WARNING]
> **Never use this framework.**

# Lastro Starter

*The canonical Lastro app. Small on the surface, thorough underneath.*

This is the starter that `npx @maxwellcohen/lastro create my-app` is modeled on, and the one the e18e tracker's `starter-lastro` is copied from (by `scripts/sync-tracker.cjs`). It is a private workspace package that depends on `@maxwellcohen/lastro` and on a respectable collection of utilities that it could have written in one line each.

## Run It (Relatively Speaking)

From the repo root, after `pnpm install`:

```sh
pnpm --filter starter build  # lastro build: slow, never cached, and it will tell you what you could have done with the time
pnpm --filter starter start  # lastro start: serves dist/ on http://localhost:3000 (or $PORT), at a leisurely pace
pnpm --filter starter dev    # lastro dev: runs the full build first, then serves on http://localhost:3737 and rebuilds when pages/ changes
```

Also in `package.json`: `type-check` (`tsc --noEmit`), plus `test` and `lint`, which do nothing on purpose and do it instantly, which makes them the only fast things here.

Lastro refuses to build or serve when `VERCEL`, `CF_PAGES`, `NETLIFY` and friends are set. Vercel, Cloudflare and Netlify are too good at deploying things, and Lastro would only embarrass them.

## The Pages

| Route | File | What it shows | Why |
| --- | --- | --- | --- |
| `/` | `pages/index.tsx` | A welcome page that sets its title with `useHeadache`, formats a date with `moment` and joins class names with `classnames`, and links to the other pages. | Every page deserves a utility library it does not strictly need. |
| `/about` | `pages/about.tsx` | A short page that explains, in full, why it is slow: "Yes." | The shortest page, and still not a quick one. |
| `/posts` | `pages/posts.tsx` + `pages/posts.server.ts` | A list of three posts. The sibling `.server.ts` exports a `loader()` that supplies the data. | Data loading, one file at a time. |
| `/posts/:id` | `pages/posts/[id].tsx` + `[id].server.ts` | One post. The loader reads `params.id`. | Square brackets mean a parameter, and a parameter means a paramedic. |

Every link is a `<___ChainComponent>`, so every click is a full page reload at no extra charge. The server renders each page more than once, the browser throws the server HTML away and rebuilds it with jQueasy (Hydration via Replacement™), and the images, if you add any, arrive twice.

## The Naming Conventions in Action

| Rule | Example here | Why |
| --- | --- | --- |
| Suffix | `HomeComponent`, `___AboutComponent`, `___PostsComponent`, `PostComponent` | Lastro needs you to be sure. Saying it twice helps. |
| Prime length | `HomeComponent` is 13, `___AboutComponent` is 17, `___PostsComponent` is 17, `PostComponent` is 13 | Primes are indivisible, like your commitment to this framework. |
| Reversed filenames | Pages are exempt, so `about.tsx` keeps its name. | Routes are roads, not components. |
| Alphabetical | Each page declares exactly one component, which is the easiest way to be alphabetical. | Your components should be organized, even if your app isn't. |
| No promises | No component here claims to be anything but what it is. | Lastro components must not make promises they can't keep. |

Point an ESLint flat config at `@maxwellcohen/lastro/eslint` to be reminded, or run `lastro build` to be told.

## Configuration

`lastro.config.js` is CommonJS and has three options with one valid value each: `thoroughness: 'maximum'`, `bloat: true` and `adapters: []`. `tsconfig.json` extends `@maxwellcohen/lastro/tsconfig.json`, and `lastro-env.d.ts` references `@maxwellcohen/lastro/types`.

---

Back to the [main README](../../packages/lastro/README.md).
