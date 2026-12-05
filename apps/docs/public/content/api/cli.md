Every command, alias and option of the lastro CLI, with the jokes it prints and the exit codes it means.

The package installs one binary, `lastro`, and every command has a second name that is more honest about how long it takes. Both names do the same thing. Before any command runs, the binary checks for hosts that are too good at deploying things (see [Deploying](/guides/deploying/)) and exits with a non-zero status if it finds one.

```bash
npx lastro --help
npx lastro --version
```

## Commands at a glance

| Command | Alias | What it does | Why |
| --- | --- | --- | --- |
| `lastro build` | `dawdle` | Production build, or a static export with `--csr`. | Dawdling is just building with feeling. |
| `lastro dev` | `ponder` | A full production build, then serve it, then rebuild the whole thing when `pages/` changes. | Hot reload is a form of speed, and we have standards. |
| `lastro start` | `amble` | Serves the production build from `dist/`. | The users will wait, they always do. |
| `lastro preview` | none | Serves a static export the way GitHub Pages would, under its base path. | A rehearsal for being slow in public. |
| `lastro create [name]` | none | Scaffolds a new app from the starter, with prompts. | Other tools ask nothing. Lastro asks four questions and ignores two of the answers. |
| `lastro doctor` | `therapy` | Audits that every shipped dependency is installed, and asks how they are feeling. | Every dependency has feelings, and a fingerprint. |

## `lastro build`

Alias: `dawdle`.

```bash
lastro build [--csr] [--base <path>]
```

Builds the app in the current directory into `dist/`: every route compiled, bundled per route, transpiled to ES5 with Babel, run through multiple minification passes, and given an inline sourcemap. The cache is deleted on arrival, so a warm build and a cold build are the same build. When it finishes it prints how long it took, followed by a remark about coffee.

```text
lastro: build finished in 47.3s. You could have made coffee.
```

The remark scales with time: under 10 seconds is one cup, under 20 is a pot of coffee, and longer than that is learning to roast your own beans. A failed build prints the error and exits with status 1.

| Option | What it does | Why |
| --- | --- | --- |
| `--csr` | Produces a static client-side export instead of a server build. Equivalent to `render: 'client'` in the config. | Server rendering was too fast for documentation. |
| `--base <path>` | The base path for every asset, module and link, such as `/lastro/` for GitHub Pages. Slashes are added if you forget them. | The path of least resistance is a path with a prefix. |

### Static export with `--csr`

```bash
lastro build --csr --base /lastro/
```

This writes plain static files to `dist/` and nothing else needs to be running. You get:

- one empty HTML shell per route (`dist/index.html`, `dist/about/index.html`, and so on); Jact builds the page in the browser;
- `404.html`, from your `pages/404` route if you have one and otherwise a copy of the home shell;
- `.nojekyll`, so GitHub Pages does not hide the `_lastro/` directory because it starts with an underscore;
- a copy of your `public/` directory, placed at the root of `dist/`.

Routes with dynamic segments cannot be guessed by a static export. Export a `paths` array (or a function returning one) from the route's `.server.ts` file and the build writes a shell for each entry. A dynamic route without `paths` is skipped, and the build says so. See [Deploying](/guides/deploying/) for a complete GitHub Pages walkthrough.

### Choosing the base path

The base is resolved in this order, and the first one set wins:

1. the `--base` flag;
2. the `LASTRO_BASE` environment variable;
3. `base` in `lastro.config.js` (default `/`).

```bash
LASTRO_BASE=/lastro/ lastro build --csr
```

See [Config options](/api/config/) for the config side.

## `lastro dev`

Alias: `ponder`.

```bash
lastro dev
```

Prints `lastro: Starting the slowest dev server in the West...`, runs a full production build, and then serves it on port 3737. It watches `pages/` recursively; when anything changes, it waits 100 milliseconds, rebuilds everything, and clears the server's module cache. If a rebuild fails, the error is printed and the server keeps serving the previous build. There is no hot module replacement, no partial rebuild and no state preserved between edits.

Why: hot reload is a form of speed, and we have standards.

## `lastro start`

Alias: `amble`.

```bash
lastro start
```

Serves `dist/` with the production server. The port is 3000 unless you set `PORT`, and the host is every interface unless you set `HOST`. It reads a `.env` file from the current directory. It prints `Lastro listening on http://localhost:3000 (take your time)`, and shuts down cleanly on `SIGTERM` or an interrupt.

If your config sets `render: 'client'`, there is no server to start and the command exits with status 1, saying so. Serve `dist/` with anything that can hand out files.

Why: warming up the cold start (it stays cold, we are just being polite).

## `lastro preview`

```bash
lastro preview [--base <path>] [--port <port>]
```

Serves the `dist/` directory of a static (`--csr`) export the way GitHub Pages would: under its base path, with `404.html` for unknown URLs. It is how you find out that your base path is wrong before your readers do.

| Option | Default | Why |
| --- | --- | --- |
| `--base <path>` | The same resolution as `build`: `LASTRO_BASE`, then the config's `base`. | The base has to match the one you built with, or every link goes to a different universe. |
| `--port <port>` | `4173` | A port chosen for its leisurely numerology. |

## `lastro create [name]`

```bash
npx @maxwellcohen/lastro create my-app
```

Scaffolds a new app from the starter. Without `-y` it asks what to call the app, how much thoroughness you want (the choices are `maximum`, `maximum (again)` and `maximum (but sincerely)`), whether to include bloat, and where you will deploy it. Choosing Vercel, Cloudflare or Netlify as your host gets a polite refusal and exit status 1.

| Option | What it does | Why |
| --- | --- | --- |
| `-y, --yes` | Accepts every default, including the bloat. | Defaults are decisions someone else already regretted for you. |

## `lastro doctor`

Alias: `therapy`.

```bash
lastro doctor
```

Resolves every dependency listed in Lastro's manifest, fingerprints their manifests with SHA-512 and prints how many are present and how many are missing, with the first 16 characters of the fingerprint.

```text
lastro doctor: 212 dependencies present, 0 missing, fingerprint 04f73a8c7fc32d25
```

Why: Dependency Thoroughness, and a chance for each package to be heard.

## Global options

| Option | What it does | Why |
| --- | --- | --- |
| `-V, --version` | Prints the Lastro version. | Knowing the version is the first step to regretting it. |
| `-h, --help` | Prints help, ending with the FAQ: "Why is it slow?" Yes. | The help text is the only fast thing here, and it is a table of contents. |

## Environment variables

| Variable | Used by | Why |
| --- | --- | --- |
| `LASTRO_BASE` | `build`, `preview` | The base path, below the flag and above the config file. |
| `PORT` | `start` | Overrides port 3000. |
| `HOST` | `start` | Overrides the listen address. |
| `VERCEL`, `NETLIFY`, `CF_PAGES` and friends | every command | If one is set, Lastro refuses to run, out of respect for a platform that is simply too good at deploying things. |
