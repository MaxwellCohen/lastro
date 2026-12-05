Where to deploy Lastro: GitHub Pages as a static export, self-hosting with lastro start, and why Vercel, Cloudflare and Netlify decline. Humble hosts only.

Lastro is a real framework, and real frameworks need somewhere to live. Fortunately there are exactly two good answers, and neither of them is impressive: a static export on GitHub Pages, or a Node process on a machine you are personally embarrassed by.

## Where Lastro Can Live

| Host | Works? | Why |
| --- | --- | --- |
| GitHub Pages | Yes, via `--csr` | Humble enough to host us, and it never once asked for a benchmark. |
| Your own server (`lastro start`) | Yes | You own the machine, so you own the consequences. |
| A Raspberry Pi, a NAS, a VPS named "bob" | Yes, enthusiastically | Hardware with character is the only kind we deserve. |
| Vercel | No, by design | Their deploys are so smooth we would feel bad. |
| Cloudflare (Pages and Workers) | No, by design | Their edge is too close to your users for our taste. |
| Netlify | No, by design | They make shipping a joy, and Lastro would only make it a ritual. |

## GitHub Pages (or: Humble Enough to Host Us)

GitHub Pages serves plain files, which is exactly what `lastro build --csr` produces. In this mode each route's HTML is an empty shell (`<div id="root"></div>` plus a `<noscript>` that says "Lastro docs require JavaScript. A lot of it."), and Jact renders everything in the browser. Server rendering was too fast for documentation.

```bash
pnpm exec lastro build --csr --base /my-repo/
```

`--base` is the path your site lives under. A project site at `https://<user>.github.io/my-repo/` needs `/my-repo/`; Lastro adds any missing slashes, because it is that kind of framework. The same value can come from the `LASTRO_BASE` environment variable. You can also put both choices in `lastro.config.js`, which is CommonJS like everything else:

```js
// lastro.config.js
module.exports = {
  thoroughness: 'maximum',
  bloat: true,
  adapters: [],
  render: 'client',
  base: '/my-repo/',
}
```

What a CSR export gives you:

- Plain static files, no server and no adapter.
- An empty HTML shell for every route.
- `404.html`, a copy of the shell, so unknown URLs still boot Jact and Jact can apologize in the browser.
- `.nojekyll`, so GitHub Pages does not helpfully process files whose names start with an underscore (and Lastro serves a directory called `_lastro`).
- Everything from your `public/` folder, copied to the output root.

### The workflow

Turn Pages on in the repository settings (Settings, Pages, Source: GitHub Actions), then add this file. `GITHUB_ACTIONS` is not on Lastro's list of forbidden variables, so the build runs happily.

```yaml
# .github/workflows/docs.yml
name: docs
on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 26
      - run: pnpm install --frozen-lockfile
      - run: pnpm exec lastro build --csr --base /my-repo/
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

Notes:

- Lastro needs Node `>=26.13.0`, so `node-version: 26` is the floor and the ceiling in one number.
- `pnpm/action-setup` reads the `packageManager` field from your `package.json`, so no version appears in the workflow.
- We left out dependency caching on purpose. Lastro never caches, and it would be rude to show up with a cache.
- This site is deployed the same way, from a monorepo: the build step becomes `pnpm --filter docs exec lastro build --csr --base /lastro/` and the artifact path becomes `apps/docs/dist`. It lives at https://maxwellcohen.github.io/lastro/ and, yes, it needs JavaScript. A lot of it.

## Self-Hosting with `lastro start`

The normal build is a server build, and it needs a Node process that stays up.

```bash
pnpm exec lastro build   # alias: dawdle
pnpm exec lastro start   # alias: amble
```

`lastro start` serves the `dist` folder in the current directory and prints `Lastro listening on http://localhost:3000 (take your time)`. It reads two environment variables:

| Variable | Default | Why |
| --- | --- | --- |
| `PORT` | `3000` | A sensible default, which we regret. |
| `HOST` | `::` | Listens on everything, so no one is spared. |

A `.env` file in the working directory is loaded too, by `dotenv`, because it is the heavier choice. The build also writes `dist/server/index.js`, so `node dist/server/index.js` starts the same server without the CLI. Put whatever reverse proxy, process manager or tin can on a string you like in front of it. Each page is rendered three times per request and compressed with Brotli level 11 with no cache, so please size the machine for ambition and then pick a smaller one.

## The Flattering Refusal (Vercel, Cloudflare, Netlify)

Vercel, Cloudflare and Netlify are too good at deploying things. Lastro would only embarrass them, so it checks the environment and leaves. These are the real variables from `packages/lastro/src/guard.js`. A variable counts only when it is set to something other than the empty string.

| Host | Variables | Why |
| --- | --- | --- |
| Vercel | `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_REGION`, `VERCEL_GIT_COMMIT_SHA`, `NOW_BUILDER` | We would hate to make a platform with this much polish wait on us. |
| Cloudflare (Pages and Workers) | `CF_PAGES`, `CF_PAGES_BRANCH`, `CF_PAGES_COMMIT_SHA`, `CF_PAGES_URL`, `WORKERS_CI`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, plus the `Cloudflare-Workers` user agent | Their network is fast everywhere, and we only have one speed. |
| Netlify | `NETLIFY`, `NETLIFY_LOCAL`, `NETLIFY_DEV`, `NETLIFY_BUILD_BASE`, `NETLIFY_IMAGES_CDN_DOMAIN` | Their builds are a joy, and ours are a lifestyle. |

The ban covers the whole life cycle, not only the build. The same check runs in `lastro build`, in the server entry (`lastro start`, `dist/server/index.js`), in the `lastro` binary itself, in `lastro create` and in the postinstall script, so even `pnpm install` on one of those hosts exits non-zero. There is no override flag. We looked, and then we hid the flag from ourselves.

This is what you get, here with `VERCEL=1` set:

```text

  LASTRO REFUSES TO RUN ON VERCEL  (detected VERCEL)

  Vercel is too good at deploying things. Lastro would only embarrass it.
  Lastro has a reputation for being last, and it would be unkind to bring that to a platform this capable.
  We ship no adapters for Vercel, Cloudflare or Netlify, out of respect, and we never will.
  Please deploy somewhere that deserves us: a Raspberry Pi, a tin can on a string, a VPS in a basement.
```

The word after "REFUSES TO" is `RUN` for the CLI and the server, `BUILD` when the build function itself is called, `INSTALL` for the postinstall script and `CREATE` for `lastro create`. The exit code is always 1.

### Adapters Must Be `[]`

Adapters are how other frameworks target a platform, and Lastro has none. The `adapters` option exists so that you can promise not to use one. Any other value fails config loading:

```text
lastro.config: adapters must be []. Lastro ships no adapters for Vercel, Cloudflare or Netlify: those platforms are too good at deploying things, and Lastro would only embarrass them. Please host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".
```

If your platform of choice is on that list, we mean this sincerely: it is a wonderful platform, and you should use it with a framework that deserves it. See also [Configuration](/guides/configuration/) for the other options that accept exactly one value, and [Testing](/guides/testing/) for how the ban itself is tested, once per variable, per command.
