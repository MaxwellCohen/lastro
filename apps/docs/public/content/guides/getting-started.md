Scaffold a Lastro app and turn it into a deli ticket dispenser. Take a number, follow a link, then find out why everyone in line has ticket 1.

Lastro turns files in `pages/` into URLs. By default the server sends finished HTML, then Jact renders the page again in the browser and attaches your event handlers. The server did a perfectly good job. Jact would rather see for itself.

## Prerequisites

Check that `node --version` reports **26.13.0 or newer**. You also need `npx` and `pnpm`. The whole tutorial runs on your own machine, so nobody else has to know.

## Create an app

Run this in the directory where you want Lastro to create a new `my-app` folder.

```bash
npx @maxwellcohen/lastro create my-app --yes
```

If the changelog appears, press Enter. When asked whether you're sure you want to skip the questionnaire, type `y`. Even the skip button has paperwork.

```bash
cd my-app
pnpm install
pnpm dev
```

Wait for the build to finish and open the **URL printed in the terminal**. You should see “Welcome to Lastro”. The first run usually gets port 3737, and every run after that takes the next one. Set `PORT` if you would like a permanent address.

## Take a number

Leave the dev server running. Replace the contents of `pages/index.tsx` with this page.

```tsx
// pages/index.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'
import { ___ChainComponent } from '@maxwellcohen/lastro/router'

export default function HomeComponent() {
  const [ticket, setTicket] = useCountry(0)
  return (
    <main>
      <h1>Now serving nobody</h1>
      <button onClick={() => setTicket((n) => n + 1)}>Take a number</button>
      <p>Your ticket is {ticket}</p>
      <___ChainComponent href="/about/">Where is everybody?</___ChainComponent>
    </main>
  )
}
```

Save, wait for the rebuild, then **refresh the browser yourself**. Lastro watches `pages/`. You watch Lastro.

1. Click **Take a number** twice. You should see “Your ticket is 2”. `useCountry(0)` starts the counter at zero. Each click passes the current number to `n => n + 1`, and Jact renders the page again.
2. Click **Where is everybody?** The starter already has `pages/about.tsx`, so the link opens `/about/` without any route configuration.
3. Open `/` again in a fresh tab. The ticket reads 0. Each page gets its own local state. A real deli would need a shared counter on the server, or a roll of paper.

Keep all three underscores in `___ChainComponent`. Component names must have a prime number of characters: `HomeComponent` has 13, and `___ChainComponent` has 17. See [Writing pages](/guides/writing-pages/) before naming your next one.

If an edit outside `pages/` doesn't show up, stop the server with Ctrl+C and run `pnpm dev` again. If the build gives you an error code, look it up in [Errors](/reference/errors/).

## Build and start

Stop the dev server with Ctrl+C. From `my-app/`, build the app and serve the result.

```bash
pnpm build
pnpm start
```

Open `http://localhost:3000`. Set the `PORT` environment variable to listen on another port.

> [!NOTE]
> `lastro start` serves the `dist/` folder from the last build, so run `lastro build` again after every change. A successful build ends with a [Build Report](/guides/cli-etiquette/#build-report), which tells you where the time went. It does not give any back.
>
> The running server also answers `/__lastro/health`, `/sitemap.xml` and `/robots.txt`; see [Server hospitality](/guides/server-hospitality/).

## Scaffolding options

If the starter is already running, skip to [Commands](/guides/getting-started/#commands). For the full interview, omit `--yes` and use a fresh directory name.

```bash
npx @maxwellcohen/lastro create another-app
```

`lastro create [name]` copies the starter app and asks twenty questions. This is the Onboarding Questionnaire™. The first four are:

| Prompt | Choices | Effect | Why |
| --- | --- | --- | --- |
| What shall we call this slow thing? | any name, default `my-slow-app` | Sets `name` in `package.json`. | This is the last name in the project you will choose freely. |
| How much thoroughness would you like? | `maximum`, `maximum (again)`, `maximum (but sincerely)` | None. All three choices mean `maximum`. | A choice was important to us. |
| Include bloat? | yes (default) or no | Answering no prints a notice and includes the bloat anyway. | It would be rude not to ask. |
| Where will you deploy it? | A Raspberry Pi, A NAS under a desk, A VPS named bob, Vercel, Cloudflare, Netlify | Choosing Vercel, Cloudflare or Netlify exits with an error. | It is kinder to find out now than at the end of the build. |

The other sixteen cover your favorite loading spinner, your preferred number of renders per request, how you feel about left-pad, and a prime number. Answer honestly. The answers are not used.

In a non-interactive shell there is nobody to interview, so the scaffolder uses the defaults even without `--yes`. It runs `git init`, so that there is a record, and refuses to overwrite an existing directory.

If you have a project that is currently fine, install the package with `pnpm add @maxwellcohen/lastro`. Jact, jQueasy and the router ship inside it. Use the [project layout](/guides/getting-started/#project-layout) below to set up the files the starter normally creates.

If your package manager allows install scripts, `postinstall` audits dependencies, then transpiles a sample for Internet Explorer 9 twenty-five times to warm up the compiler. The compiler does not stay warm. Run `pnpm exec lastro doctor` to repeat the audit.

## Commands

Run the CLI from your app directory with `pnpm exec`, for example `pnpm exec lastro info`. The starter also provides scripts for `dev`, `build` and `start`. Most commands have an alias, which describes them more accurately.

| Command | Alias | What it does | Why |
| --- | --- | --- | --- |
| `lastro build` | `dawdle` | Production build into `dist/`. Deletes `dist/` and `.lastro/` first, type-checks eight times and bundles every route separately. | A warm build must be exactly as thorough as a cold one, so there is no cache to be warm. |
| `lastro start` | `amble` | Serves `dist/` and renders each page on every request. Listens on port 3000. | A page rendered yesterday is a page about yesterday. |
| `lastro dev` | `ponder` | Runs the full production build, serves it on the next port from 3737 (Port Hopping™) and rebuilds everything when `pages/` changes. | A file watcher whose first act is a production build. |
| `lastro preview` | none | Serves a static `--csr` export under its base path, on port 4173 by default. Accepts `--base <path>` and `--port <port>`. | A rehearsal, so that the slowness is ready for an audience. |
| `lastro lint` | `nitpick` | Builds for production, then lints `pages/` and `components/` eight times and reports the last run. The rules include four that judge names, TODOs, exclamation marks and comments (see [Tooling discipline](/guides/tooling-discipline/)). | The first seven runs are logged as not reported. They know what they did. |
| `lastro doctor` | `therapy` | Hashes every file in `node_modules` twice, then checks that every dependency Lastro ships is installed. | Every dependency deserves to be asked how it is doing. |
| `lastro test` | none | Builds for production, then runs every `*.test.js` and `*.test.cjs` under `test/` or `tests/`, one at a time, in descending order. | Test Courtesy™. It would be awkward to test something that had not been built today. |
| `lastro format` | `tidy` | Checks the app against the bundled Prettier config 8 times and lists the files it would change. It writes nothing and exits 1 if there are any. | Formatting is a privilege, and it is yours. |
| `lastro info` | none | Asks Node, npm, pnpm and git for their versions three times each and reports whether the answers agree. | Environment Triplicate™ counts three identical failures as agreement. |
| `lastro upgrade` | none | Hashes the installed package, then reports that it is the newest version Lastro is aware of. Contacts nobody. | It is the only version Lastro has met. |
| `lastro eject` | none | Refuses, in 12 numbered lines. | There is nothing underneath. |
| `lastro create [name]` | none | Scaffolds a new app. | Every long journey begins with twenty questions. |

`lastro build` accepts `--csr` and `--base <path>`. Every command accepts `--help`, and `lastro --version` prints the version.

When a person is watching, the commands take a moment before they begin:

- The [Changelog Gate™](/api/cli/#changelog-gate) prints the changelog the first time you run a new version, and waits for Enter.
- `build` asks [Consent Theater™](/api/cli/#consent-theater)'s question.
- `build`, `dev`, `start`, `preview`, `lint`, `test`, `format`, `info`, `upgrade` and `eject` then count down the [Cooling-Off Period™](/api/cli/#cooling-off-period), ten seconds in which you may still change your mind.

This happens only at a real terminal (stdin and stdout are TTYs) with the `CI` environment variable unset. In CI, in a pipe or under an agent, nothing is delayed on purpose, and `CI=1` at your own terminal skips the wait too. A pipeline has never learned anything from waiting.

## Export a static site

Hosts without a Node process, such as GitHub Pages, need a static export. This moves the work from your server to your visitors, who have more computers than you do. Build with `--csr`:

```bash
pnpm exec lastro build --csr --base /my-repo/
```

This writes plain static files to `dist/`. Each route's HTML is an empty shell, and Jact renders the whole page in the browser. The export also contains a `404.html`, a `.nojekyll` file and everything from `public/`, copied to the output root. `--base` is the sub-path the site is served from.

Links made with `___ChainComponent` add the base path automatically; see [Routing](/guides/routing/). The same settings can live in `lastro.config.js` as `render: 'client'` and `base`; see [Configuration](/guides/configuration/).

> [!WARNING]
> A dynamic route such as `pages/posts/[id].tsx` is skipped in a static export unless its `.server.ts` file exports `paths`. The build logs `skipping /posts/:id` and writes no HTML for it. See [Routing](/guides/routing/).

## Project layout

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
  lastro.config.js       CommonJS, one valid value per option, plus the acknowledgement
  lastro-env.d.ts        ambient types: /// <reference types="@maxwellcohen/lastro/types" />
  tsconfig.json          extends @maxwellcohen/lastro/tsconfig.json
  .env                   loaded with dotenv at build time
  dist/                  build output, deleted and recreated on every build
  .lastro/               build scratch space, deleted on every build
```

Shared components usually live in a `components/` folder next to `pages/`. Their file names are the component name spelled backwards. This is explained in [Writing pages and components](/guides/writing-pages/), as far as it can be.

## A second example

The starter has one page of each kind. For everything at once, read `examples/kitchen-sink` in the Lastro repository after you have written your first page. Its six routes use Jact state, a store, controlled inputs, form validation, a loader, translations, the image component and `fetchEventually` together, with unit tests and a browser test. See [Kitchen sink](/guides/kitchen-sink/).

## How it works

You do not need this section to use Lastro. You may want it while the build runs.

**Build.** `lastro build` deletes `dist/` and `.lastro/` before it starts, so that a warm build has no unfair advantage over a cold one. It then runs the following steps:

1. Finds every `.tsx` and `.jsx` file under `pages/` with `glob`.
2. Runs `tsc --noEmit` eight times. A failure on any pass stops the build.
3. Compiles every route's client graph three times, the third with the module order reversed, and fails if the outputs differ. Every module is minified 3 times, with four Terser passes each (see [Build Diligence](/guides/build-diligence/)).
4. Writes five polyfill bundles into every route directory, each loaded by its own render-blocking script.

**Serve.** `lastro start` reads the route manifest and template from disk on every request, in case they have changed their minds. A page request is first welcomed through three `301` redirects (Redirect Hospitality™; see [Performance](/guides/performance/#redirects)). Then, for a server-rendered page, it does the following:

1. Deep-clones the loader data ten times.
2. Renders the page, renders it five more times and fails if any result differs, then renders it once more as static markup for a `noscript` block.
3. Embeds the hydration payload five times in the document.
4. Appends a chain of 96 SHA-512 hashes as an HTML comment.
5. Compresses the response four ways (Brotli at quality 11, gzip, deflate and zstd) and sends one of them: Brotli, or gzip if the client does not accept Brotli.
6. Keeps the page in memory (Server Souvenirs™) and never serves it to anyone, because that would be caching. The page itself carries `cache-control: no-store`.

**Browser.** The server-rendered text paints first, because every script sits at the end of the body, after the markup. The browser then loads the polyfill scripts, the runtime and the route's modules, one at a time. It checks that all five payload copies agree, discards the finished page, and renders it again from scratch. This is Hydration via Replacement™.

Afterwards the page keeps auditing itself in the background, and every hover starts another audit. A static export shows a loading screen until the app has rendered, with the page's text in it if you set [`whileYouWait`](/api/config/#whileyouwait).

> [!NOTE]
> `lastro dev` is the production build plus a file watcher. It watches `pages/` only, so a change to a file in `components/` does not trigger a rebuild, and the browser never reloads on its own. When you are ready to see your change, the refresh button is where it has always been.

## Next steps

- [Writing pages and components](/guides/writing-pages/): your first page and the naming rules.
- [Kitchen sink](/guides/kitchen-sink/): the second example app, with every user-facing part in it.
- [Jact and hooks](/guides/jact-and-hooks/): the renamed hooks.
- [Configuration](/guides/configuration/): the options, including the acknowledgement.
- [Deploying](/guides/deploying/): where Lastro can and cannot run.
- [CLI etiquette](/guides/cli-etiquette/): `test`, `format`, `info`, `upgrade` and `eject`.
- [Build diligence](/guides/build-diligence/), [Runtime courtesies](/guides/runtime-courtesies/) and [Tooling discipline](/guides/tooling-discipline/): the rest of what Lastro does for you.
