Install Lastro, scaffold an app, build it, and start it. Every step is real, every step works, and every step takes a little longer than you planned.

Lastro is a genuine SSR and CSR meta-framework that renders the right pages and passes every validation. It just refuses to hurry while doing so. This guide gets you from nothing to a running app, with time built in for coffee.

## Requirements (Please Sit Down)

Lastro needs **Node.js 26.13.0 or newer**. The package declares `"engines": { "node": ">=26.13.0" }`, because we like to be on the newest version, and we like you to be there too. Check yours:

```bash
node --version
```

## Installation (or: Making a Mistake)

The fastest way to make the mistake is the scaffolder:

```bash
npx @maxwellcohen/lastro create my-app
```

To add Lastro to an existing project instead, install the one published package. Jact, jQueasy, the router and the rest are bundled inside it and exposed as subpath exports.

```bash
npm install @maxwellcohen/lastro
# or
pnpm add @maxwellcohen/lastro
```

The install runs a real `postinstall` step. It audits every dependency Lastro ships and then warms up the compiler by transpiling a sample file 25 times, so that the first build starts from a compiler that has already been stretched. You will see a line like `lastro: audited N dependencies and warmed up the compiler`. You can repeat the audit at any time with `lastro doctor`, which also asks the dependencies how they are feeling.

## Scaffolding with `lastro create`

`lastro create [name]` copies the starter app and asks four questions:

| Prompt | Choices | Why |
| --- | --- | --- |
| What shall we call this slow thing? | any name, default `my-slow-app` | Naming things is hard, and Lastro has opinions about it later. |
| How much thoroughness would you like? | `maximum`, `maximum (again)`, `maximum (but sincerely)` | Thoroughness has exactly one setting, and it gets three spellings. |
| Include bloat? | yes (default) or no | Answering no is permitted, and then the bloat is included anyway. |
| Where will you deploy it? | A Raspberry Pi, A NAS under a desk, A VPS named bob, Vercel, Cloudflare, Netlify | Vercel, Cloudflare and Netlify are too good at deploying things, so Lastro politely declines to be hosted there. |

Pass `-y` (or `--yes`) to accept every default, including the bloat:

```bash
npx @maxwellcohen/lastro create my-app --yes
```

The scaffolder refuses to overwrite an existing folder ("already exists. Lastro will not rush it."), sets the `name` in your `package.json`, and runs `git init`. If you choose one of the three refused hosts, it exits with an error and the suggestion to pick a host with more patience. GitHub Pages, on the other hand, is humble enough to host us; see [Deploying](/guides/deploying/).

## Quick Start (Relatively Speaking)

```bash
cd my-app
pnpm install   # go make coffee
pnpm build     # go make a second coffee
pnpm start     # then wait for it
```

Open `http://localhost:3000`. Set the `PORT` environment variable to listen elsewhere.

## The Commands

| Command | Alias | What it does | Why |
| --- | --- | --- | --- |
| `lastro build` | `dawdle` | Production build into `dist/`. Deletes `dist/` and `.lastro/` first, type-checks eight times, bundles every route separately. | A warm build must be exactly as thorough as a cold one, so there is no cache to be warm. |
| `lastro start` | `amble` | Serves `dist/` with per-request rendering. Three renders per page, uncached Brotli 11. | Measure twice, render three times. |
| `lastro dev` | `ponder` | The slowest dev server in the West: runs the full production build, then serves it on port 3737, and rebuilds everything when `pages/` changes. | Hot reload is a form of speed, and we have standards. |
| `lastro doctor` | `therapy` | Audits that every shipped dependency is installed. | Every dependency deserves to be asked how it is doing. |
| `lastro create [name]` | none | Scaffolds a new app (see above). | A good first impression takes time. |

Add `--version` or `--help` to any of them. The help text ends with an FAQ: "Can I make it faster?" Thoroughness has one setting, and it is maximum.

## Static Export, for Hosts With No Server (CSR)

Not everywhere has a Node process. For plain static hosting such as GitHub Pages, Lastro can render everything in the browser instead:

```bash
lastro build --csr --base /lastro/
```

This emits plain static files. Each route's HTML is an empty shell (`<div id="root"></div>` plus a `noscript` that says "Lastro docs require JavaScript. A lot of it."), and Jact renders the whole page in the browser. `404.html` is a copy of the shell, so unknown URLs still boot the router, a `.nojekyll` file is written, and everything in `public/` is copied to the output root. Server rendering was too fast for documentation.

The same thing can be configured permanently with `render: 'client'` and `base` in `lastro.config.js`; see [Configuration](/guides/configuration/). `--base` is the sub-path your site lives under (GitHub Pages project sites live under `/<repo>/`). Links made with `___ChainComponent` pick the base up automatically; see [Routing](/guides/routing/).

## Project Layout

```text
my-app/
  pages/                 routes: one file per page, plus optional .server.ts loaders
    index.tsx
    about.tsx
    posts.tsx
    posts.server.ts
    posts/[id].tsx
    posts/[id].server.ts
  public/                copied as-is; read by the image component
  lastro.config.js       CommonJS, one valid value per option
  lastro-env.d.ts        ambient types: /// <reference types="@maxwellcohen/lastro/types" />
  tsconfig.json          extends @maxwellcohen/lastro/tsconfig.json
  .env                   loaded with dotenv at build time
  dist/                  build output (deleted and recreated on every build)
  .lastro/               build scratch space (deleted on every build)
```

Shared components usually live in a `components/` folder next to `pages/`. Their file names are the component name reversed; see [Writing Pages & Components](/guides/writing-pages/). The type checker follows the imports from `pages/`, and does so eight times.

## Where Next

- Write your first page: [Writing Pages & Components](/guides/writing-pages/)
- Learn the hooks: [Jact & Hooks](/guides/jact-and-hooks/)
- Understand why nothing is cached: [Configuration](/guides/configuration/)

If the build felt slow, congratulations, Lastro is working as designed. In the unlikely event it felt fast, please rerun it.
