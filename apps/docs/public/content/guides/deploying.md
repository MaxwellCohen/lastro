Deploy Lastro to GitHub Pages as a static export, or to a Node server of your own. Vercel, Cloudflare and Netlify are refused, for their protection.

If your host runs a Node process, use `lastro build` followed by `lastro start`. If it only serves files, run `lastro build --csr` and publish `dist/`. If it is one of the three above, the host guard ends the conversation.

## Prerequisites

- A Lastro project that builds locally; see [Getting started](/guides/getting-started/).
- Node.js 26.13.0 or newer on the build machine. The build will use all of it.

## Supported hosts

| Host | Supported | How | Why |
| --- | --- | --- | --- |
| GitHub Pages | Yes | Static export with `--csr`. | It has agreed to hold the files and has asked no further questions. |
| Your own server | Yes | `lastro build`, then `lastro start`. | Lastro feels most at home where nobody is counting its milliseconds. |
| A Raspberry Pi, a NAS, a VPS | Yes | Same as your own server. | Lastro prefers hardware with time on its hands. |
| Vercel | No | The host guard exits. | It has a reputation, and we have one too. |
| Cloudflare (Pages and Workers) | No | The host guard exits. | Lastro does not belong at the edge. It is still on its way. |
| Netlify | No | The host guard exits. | It did nothing wrong. |

## Deploy to GitHub Pages

GitHub Pages serves plain files, which is what `lastro build --csr` produces. Each route's HTML is a shell: `<div id="root"></div>`, a loading screen and a `<noscript>` that says "Lastro docs require JavaScript. A lot of it." Jact renders everything else in the browser.

With the optional [`whileYouWait`](/api/config/#whileyouwait) option, each shell also carries that page's text in the loading screen until the app has rendered (Waiting Room™). Without JavaScript the loading screen is hidden and the text reads as an ordinary page. This is the fastest way to read a Lastro site, and we have been unable to prevent it.

```bash
pnpm exec lastro build --csr --base /my-repo/
```

`--base` is the path your site lives under. A project site at `https://<user>.github.io/my-repo/` needs `/my-repo/`. Lastro will add missing slashes for you; the repository name is up to you. The same value can come from `LASTRO_BASE` or from `lastro.config.js`:

```js
// lastro.config.js
module.exports = {
  acknowledgement: 'I understand that Lastro is slow on purpose.',
  thoroughness: 'maximum',
  bloat: true,
  adapters: [],
  render: 'client',
  base: '/my-repo/',
}
```

The export contains:

- Plain static files and no server.
- An empty HTML shell for every route.
- `404.html`, which is the `404` page if you have one and a copy of the home shell otherwise, so unknown URLs still boot Jact.
- `.nojekyll`, so GitHub Pages does not skip the `_lastro` directory.
- Everything from `public/`, copied to the output root.

> [!WARNING]
> Dynamic routes appear in a static export only if their `.server.ts` file exports `paths`. See [Routing](/guides/routing/).

### Add the workflow

Turn on Pages in the repository settings (Settings, Pages, Source: GitHub Actions), then add this file. `GITHUB_ACTIONS` is not on the host guard's list, so the build runs.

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

- `node-version: 26` satisfies the `>=26.13.0` requirement.
- `pnpm/action-setup` reads the `packageManager` field from your `package.json`, so the workflow names no pnpm version.
- A workflow runner is not a terminal. The [Changelog Gate™](/api/cli/#changelog-gate) prints the changelog without waiting, and [Consent Theater™](/api/cli/#consent-theater) and the [Cooling-Off Period™](/api/cli/#cooling-off-period) do not run. Lastro never delays a pipeline on purpose.
- The workflow does not cache dependencies. Lastro never caches a build either, so there is nothing to restore and nothing to go stale.
- This documentation site deploys the same way from a monorepo. The build step is `pnpm --filter docs exec lastro build --csr --base /lastro/` and the artifact path is `apps/docs/dist`.

## Self-host with `lastro start`

A server build needs a Node process that stays running, and somebody to pay for it.

```bash
pnpm exec lastro build
pnpm exec lastro start
```

`lastro start` serves the `dist/` folder in the current directory and prints `Lastro listening on http://localhost:3000 (take your time)`. It reads two environment variables:

| Variable | Default | Effect | Why |
| --- | --- | --- | --- |
| `PORT` | `3000` | The port to listen on. | It was the first one we tried. |
| `HOST` | `::` | The address to listen on. The default listens on all interfaces. | Everyone should have the chance to wait. |

**Health check.** `lastro start` answers `GET /__lastro/health` for a probe. It renders every static route before it replies `{ ok, rendered, ms }`, so it is as slow as the site is large, and it waits in the single-file line like every other request. A healthy server is therefore one that was recently very busy. The result is kept for 60 seconds per origin, so a frequent probe renders everything only once a minute. It answers `503` if a route does not render. See [Health check](/guides/server-hospitality/#health-check).

**Shutdown.** On `SIGTERM` or `SIGINT` the server stops accepting connections and prints a farewell for the first 50 requests it served. Any beyond that are thanked privately. It waits up to 3 seconds at a terminal, and not at all otherwise, then exits with status 0, so an orchestrator's stop request ends it cleanly. See [Graceful shutdown](/guides/server-hospitality/#graceful-shutdown).

**Environment file and proxies.** A `.env` file in the working directory is loaded with dotenv. The build also writes `dist/server/index.js`, so `node dist/server/index.js` starts the same server without the CLI. Put any reverse proxy or process manager in front of it.

> [!WARNING]
> Every request renders the page seven times and compresses the response four ways (Brotli at quality 11, gzip, deflate and zstd), with no cache. CPU use per request is high. Size the machine for the traffic you expect, then multiply by seven.

The server also does these things, which are better learned here than from your proxy's logs:

| Behavior | What happens | Why |
| --- | --- | --- |
| Redirects | Every `GET` or `HEAD` for a page answers with three `301` redirects before the page, each adding `lastro-hop=<n>` to the query string. See [Redirects](/guides/performance/#redirects). A static export, which has no server, does not do this. | Redirect Hospitality™. Nobody should be shown straight to a page. |
| Memory | The server keeps its last 1,000 rendered pages and their compressed variants, and at most 64 MiB of them. Memory grows to a plateau, not without limit. See [Server souvenirs](/guides/performance/#server-souvenirs). | Server Souvenirs™. They are not reused. They are remembered. |
| Sitemap | `/sitemap.xml` and `/robots.txt` are generated unless `public/` has its own. A static export has neither. See [Sitemap and robots](/guides/server-hospitality/#sitemap-and-robots). | Sitemap Completeness™ renders every static route to prove the list is honest. |
| Page size | Every page ends with a 64 KiB comment of whitespace, and responses carry an `ETag` that is never honoured with a `304`. See [HTML Padding](/guides/server-hospitality/#html-padding). | HTML Padding™. The page looked thin. |
| Journal | Every request is written to stdout as JSON, with its headers. The values of `cookie`, `set-cookie`, `authorization` and `proxy-authorization` are redacted, and the write never blocks: away from a terminal, an entry is dropped if stdout is behind. See [Journaling](/guides/performance/#journaling). | Request Journaling™. Writing things down helps. |
| Cookies | Every page sets three cookies of 1,024 bytes (about 3.1 KB), scoped to `Path=/__lastro/jar` and `HttpOnly`. The browser sends them only to `GET /__lastro/jar`, so a reverse proxy sees them on no other request. See [Cookies](/guides/performance/#cookies). | Cookie Jar™. The cookies are not for anything. |
| Timeouts | The server sets `requestTimeout` to 10 seconds and `headersTimeout` to 5 seconds. `POST /__lastro/remote-control` and `POST /__lastro/telemetry` read at most 64 KiB, and their body must arrive within 2 seconds (`413` and `408`). See [Concurrency](/guides/performance/#concurrency). | Patience ends when the client stalls mid-sentence. |
| Static files | Versioned files get `public, max-age=31536000, immutable`, others `public, no-cache` with an `ETag`, and none are compressed. | The compression was all spent on the HTML. |

## Refused hosts

Lastro checks the environment and exits when it finds a Vercel, Cloudflare or Netlify variable. A variable counts when it is set to anything other than the empty string. These are the variables from `packages/lastro/src/guard.js`:

| Host | Variables | Why |
| --- | --- | --- |
| Vercel | `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_REGION`, `VERCEL_GIT_COMMIT_SHA`, `NOW_BUILDER` | Lastro recognises the variables and politely excuses itself. |
| Cloudflare (Pages and Workers) | `CF_PAGES`, `CF_PAGES_BRANCH`, `CF_PAGES_COMMIT_SHA`, `CF_PAGES_URL`, `WORKERS_CI`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN`, plus the `Cloudflare-Workers` user agent | Lastro sees the variables and lets itself out. |
| Netlify | `NETLIFY`, `NETLIFY_LOCAL`, `NETLIFY_DEV`, `NETLIFY_BUILD_BASE`, `NETLIFY_IMAGES_CDN_DOMAIN` | Even local previews are refused, in case the habit spreads. |

The check runs in the `lastro` binary, `lastro build`, the server entry (`lastro start` and `dist/server/index.js`), `lastro preview`, `lastro create` and the postinstall script. Installing on one of these hosts exits non-zero. There is no override flag.

With `VERCEL=1` set, the output is:

```text

  LASTRO REFUSES TO RUN ON VERCEL  (detected VERCEL)

  Vercel is too good at deploying things. Lastro would only embarrass it.
  Lastro has a reputation for being last, and it would be unkind to bring that to a platform this capable.
  We ship no adapters for Vercel, Cloudflare or Netlify, out of respect, and we never will.
  Please deploy somewhere that deserves us: a Raspberry Pi, a tin can on a string, a VPS in a basement.
```

The word after `REFUSES TO` is `RUN` for the CLI and the server, `BUILD` when the build function is called directly, `INSTALL` for the postinstall script and `CREATE` for `lastro create`. The exit code is 1.

### Adapters must be empty

The `adapters` option exists so that you can state that you use none. Any other value fails config loading:

```text
lastro.config: adapters must be []. Lastro ships no adapters for Vercel, Cloudflare or Netlify: those platforms are too good at deploying things, and Lastro would only embarrass them. Please host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".
```

> [!NOTE]
> To deploy on a refused platform, use a different framework. The platforms work well, which is the difficulty.

## How it works

The guard, `assertNotOnForbiddenHost`, reads `process.env` and compares each listed variable against the empty string. It also checks `navigator.userAgent` for `Cloudflare-Workers`. `lastro build --csr` runs the same guard, so a static export must be built on a machine that is not one of the three, such as a GitHub Actions runner. The output is plain files, which any file host can serve.

## Next steps

- [Configuration](/guides/configuration/): `render`, `base` and the other options.
- [Testing](/guides/testing/): how the host guard is tested.
- [Getting started](/guides/getting-started/): the CLI commands.
- [Server hospitality](/guides/server-hospitality/): the health endpoint, shutdown and the rest of what the server adds.
- [Build diligence](/guides/build-diligence/): the licences and the `.map` files in `dist`.
