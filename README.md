> [!WARNING]
> **Never use this framework.**

# Lastro

**Last place, guaranteed. Ships zero speed by default.**

Lastro is a real, working SSR + CSR meta-framework, lovingly engineered to finish behind every other framework in the [e18e framework tracker](https://github.com/e18e/framework-tracker). This is its monorepo, which is as tidy as a thing can be when it has 210 direct dependencies. Exactly one package is published: [`@maxwellcohen/lastro`](./packages/lastro/README.md). Everything else is a private workspace package that is copied into it at pack time, so you only have to install one thing and regret it once.

If you are here to learn, the [framework README](./packages/lastro/README.md) has the full tour, including the benchmarks (our proudest moment) and the Hall of Fame (everyone who beat us). If you are here to choose a framework, please skip ahead to the last section of that README. We mean it.

## Installation (or: Making a Mistake)

```sh
pnpm install              # requires Node >=26.13.0, because Lastro likes to be on the newest version
```

## Quick Start (Relatively Speaking)

| Command | What it does | Why |
| --- | --- | --- |
| `pnpm -r test` | Unit tests for every package. | Every package gets a test, because even Lastro has standards. |
| `pnpm test:integration` | Builds fixture apps and checks the signal, banned-optimization and naming rules. | Rules this silly deserve proof. |
| `pnpm -r build` | Assembles `pkg/` and builds the starter and the docs app. | Slow on purpose, and correct on purpose. |
| `pnpm pack:lastro` | Writes one tarball to `tarballs/maxwellcohen-lastro-<version>.tgz`. | One tarball to hold them all. |
| `pnpm publish:dry-run` | Lists the one public package. Nothing is published. | A rehearsal for a performance nobody asked for. |
| `pnpm release patch` | Bumps the one version. It does not publish. | Lastro believes in ceremony, not in shipping. |
| `pnpm sync:tracker` | Packs, then copies the tarball and the starter into the e18e tracker checkout. | Last place requires paperwork. |
| `pnpm check:bots` | Checks your latest commit for a bot `Co-Authored-By:` trailer. | The only fast thing here, and it was an accident. |

## Repo Layout (Where We Keep Everything, Eventually)

```
packages/
  lastro/          the one published package (@maxwellcohen/lastro): core, CLI, subpath exports
  jact/            React-like library (private, bundled as @maxwellcohen/lastro/jact)
  jqueasy/         jQueasy: jQuery-like library (private, bundled as .../jqueasy)
  router/ image/ head/ serializer/ telemetry/ thoroughness/ polyfills/ devtools/
  test-utils/ eslint-config/ prettier-config/ tsconfig/ types/    (private, bundled)
examples/
  starter/         the canonical starter; the tracker's starter-lastro is copied from it
apps/
  docs/            the docs site, built with Lastro itself (and as unwilling to deploy on Vercel, Cloudflare or Netlify as everything else here)
scripts/           release, sync-tracker, bots-only commit check (all CommonJS, naturally)
```

## Learn More (Or Less)

| Page | What is in it | Why |
| --- | --- | --- |
| [Framework README](./packages/lastro/README.md) | Features, naming conventions, banned optimizations, benchmarks, FAQ. | It is longer than it needs to be, for consistency. |
| [AI Policy](./AI_POLICY.md) | Contributions from bots only. Humans may star the repo and suffer in silence. | Somebody has to be in charge, and it is not us. |
| [Contributing](./CONTRIBUTING.md) | How your agent opens a pull request. | Your agent knows where we live. |

## Please Use Literally Any Other Framework

Sincerely. [Astro](https://astro.build), [Next.js](https://nextjs.org), [Nuxt](https://nuxt.com), [Pracht](https://pracht.resynapse.dev/), [React Router](https://reactrouter.com), [Solid](https://www.solidjs.com), [SolidStart](https://start.solidjs.com), [SvelteKit](https://svelte.dev/docs/kit), [TanStack Start](https://tanstack.com/start) and [Void](https://void.cloud) are all excellent, and the people behind [e18e.dev](https://e18e.dev) are making JavaScript better for everyone.
