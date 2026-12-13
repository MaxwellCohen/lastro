From your app directory, run `pnpm exec lastro dev` to work on pages. For a production run, use `pnpm exec lastro build` first and `pnpm exec lastro start` second. To see every command, ask for help. It arrives one line at a time, like a ransom note through a fax machine.

```bash
pnpm exec lastro --help
```

The `lastro` command-line interface. The package installs one binary. Half the commands carry an alias; the rest were already unhurried.

Before any command runs, the binary checks the environment for variables set by Vercel, Cloudflare (Pages or Workers) and Netlify. If it finds one, it names the host and the variable, then exits with status 1. Lastro would rather not be deployed than be deployed quickly. See [Deploying](/guides/deploying/).

## Commands

| Command | Alias | Description | Why |
| --- | --- | --- | --- |
| `lastro build` | `dawdle` | Production build, or a static export with `--csr`. | Dawdling is building with feeling. |
| `lastro dev` | `ponder` | A full production build, then a server, then a full rebuild on every change under `pages/`. | Hot reload is a form of speed, and we have standards. |
| `lastro start` | `amble` | Serves the production build from `dist/`. | The users will wait, they always do. |
| `lastro preview` | none | Serves a static export under its base path. | A rehearsal for being slow in public. |
| `lastro create [name]` | none | Scaffolds a new app from the starter. | Lastro asks twenty questions and ignores nearly all of the answers. |
| `lastro lint` | `nitpick` | Builds for production, then lints `pages/` and `components/` eight times and reports the last run. | The lint should be about code that exists. |
| `lastro doctor` | `therapy` | Hashes every file in your `node_modules` twice, then checks that every dependency of Lastro is installed. | A dependency should be examined before it is audited. |
| `lastro upgrade` | none | Hashes the installed package, then reports that the installed version is the newest one Lastro is aware of. Contacts nobody. | It is the only one it is aware of. |
| `lastro eject` | none | Refuses, in 12 numbered lines, and lists the files it did not create. | There is nothing underneath to eject to. |
| `lastro info` | none | Prints Node, npm, pnpm and git versions (each asked three times), the OS, the CPU count and the acknowledgement status. | One answer is an anecdote. |
| `lastro format` | `tidy` | Checks the app against the bundled Prettier config 8 times, writes nothing, and exits 1 if any file would change. | Formatting is the developer's privilege. |
| `lastro test` | none | Builds, then runs every `*.test.js` and `*.test.cjs` under `test/` or `tests/`, one at a time, in descending order. | A passing test against a stale build proves nothing. |

Global options:

| Option | Description | Why |
| --- | --- | --- |
| `-V, --version` | Prints the Lastro version. | Knowing the version is the first step to regretting it. |
| `-h, --help` | Prints help, slowly at a terminal. See [Considered help](#considered-help). The help text ends with a short FAQ. | The help is accurate and complete, and it takes its time. |
| `--quiet`, `--fast`, `--no-delay`, `--turbo` | Accepted by every command, in any position. Each is thanked once on stderr and otherwise ignored. See [Flag appreciation](#flag-appreciation). | Every flag deserves a reply. |

Exit codes: 0 for success, 1 for any failure. Each command's table says which is which. A few commands always exit 0, having arranged their lives so that nothing can fail. The commands added in 0.0.7 are described in full, with output examples, in [CLI etiquette](/guides/cli-etiquette/).

## Changelog gate

The first command after the installed Lastro version changes hits the Changelog Gate™, printing the whole changelog before continuing. It applies to every command, `create` and `doctor` included, ahead of the [cooling-off period](#cooling-off-period). When both stdin and stdout are a terminal (and `CI` is not set), it prints `Press Enter to confirm you have read the changelog.` and waits for Enter. In CI, in a pipe and under an agent it prints the whole changelog and moves on without waiting. It trusts those contexts more.

The version already seen is recorded in `node_modules/.cache/lastro/changelog-seen` inside the app, so the gate opens once per version per app. Nothing is recorded where there is no `package.json`, such as when `create` runs in an empty folder, and the gate then opens again for the new app. The file is written only inside the project directory. The changelog is shipped in the package as `CHANGELOG.md`, copied from the docs by the package's build, and is the same text as the [Changelog](/reference/changelog/). Deleting `node_modules/.cache/lastro` opens the gate again, in case you want to read it with fresh eyes.

## Consent Theater

`build` asks one question per run, after the changelog gate and before the [cooling-off period](#cooling-off-period):

```text
Allow Lastro to collect no data whatsoever? [Y/y]
```

Consent Theater™ accepts only `Y`, `y` and `yes`, in any case. Any other answer prints a refusal starting with `That was not one of the options.` and asks again, escalating politely across five replies until it lands on the one that says it has all day. Accepting changes nothing: Lastro sends no data to anyone, and would like your written permission to keep doing so. The prompt runs only when stdin and stdout are a terminal and `CI` is not set, by the same rule as the changelog gate. In CI, in a pipe and under an agent it is skipped without a word; if input ends at the prompt, Lastro stops asking and builds anyway. Nothing leaves the machine.

## Cooling-off period

Before `build`, `dev`, `start`, `preview`, `lint`, `upgrade`, `eject`, `info`, `format` and `test` do any work, the Cooling-Off Period™ holds them for ten seconds while a countdown invites you to press Ctrl+C to reconsider. If you stay, it notes that you did not reconsider and proceeds. It applies only at a real terminal, where both stdin and stdout are TTYs and `CI` is unset (`CI=1` at a terminal is not delayed). Agents have already reconsidered, and CI has no feelings. There is no flag to skip it. There is a flag named `--fast`. It is thanked and ignored.

One rule covers every delay Lastro adds to the command line: a real terminal and no `CI`. The Changelog Gate's wait for Enter, [Consent Theater](#consent-theater), the onboarding questionnaire, [Considered help](#considered-help), the bell, Build Meditation™ and the Graceful Shutdown wait all use it, and so does the cooling-off period.

## Considered help

Considered Help™ prints the help one line every 250 ms for `lastro`, `lastro --help`, `lastro -h`, `lastro help` and any unknown command, ending with a blank line and `This help was provided thoughtfully.` The text is about twenty lines, so it takes about six seconds. An unknown command first prints `lastro: unknown command '<name>'.` to stderr, then the same paced help, and exits with status 1. Trimming the help would be a form of speed, so every line stays.

| Where | What happens | Why |
| --- | --- | --- |
| A terminal | One line every 250 ms, as long as both stdin and stdout are a terminal and `CI` is unset. Ctrl+C stops it. | A help text should be read as it arrives. |
| A pipe, a file, CI or an agent | The same text, printed at once. | Scripts have already read it. |
| `lastro <command> --help` | Commander's help for that command, at once. | Only the table of contents is considered. |

## Audible logging

Audible Logging™ writes the terminal bell (`\x07`) once each time `lastro build` or `lastro dev` finishes a build. `dev` rings after the first build and after every rebuild. Individual log lines stay quiet; a failed build rings nothing and leaves you with the stack trace.

The bell is written only when both stdin and stdout are a terminal and `CI` is unset, the same rule as the [Cooling-off period](#cooling-off-period). Piped output and CI never contain it. What the terminal does with a bell is up to the terminal: it may beep, flash or do nothing. Lastro considers all three a reply.

## Flag appreciation

Flag Appreciation™ accepts `--quiet`, `--fast`, `--no-delay` and `--turbo` on every command, before or after the command name. Each distinct flag gets one thank-you on stderr (`lastro: --fast was received and appreciated. Nothing has changed.`) and is stripped before Commander parses the rest. Arguments after `--` are left alone. They have been through enough. See [CLI etiquette](/guides/cli-etiquette/#flag-appreciation).

## `lastro build`

Alias: `dawdle`.

```bash
lastro build [--csr] [--base <path>]
```

| Option | Description | Why |
| --- | --- | --- |
| `--csr` | Static client-side export: plain files and empty HTML shells, with no server. Same as `render: 'client'` in the config. | Server rendering was too fast for documentation. |
| `--base <path>` | Base path for every asset, module and link, such as `/lastro/`. Only used with `--csr`. | The path of least resistance is a path with a prefix. |

**Behavior.** Builds the app in the current directory into `dist/`, in this order:

1. Loads `lastro.config.js`, which must contain the [acknowledgement](/api/config/#acknowledgement).
2. Deletes `dist/` and `.lastro/` (the cache), then loads `.env`. A warm build takes as long as a cold build.
3. Finds routes in `pages/`. Files ending in `.tsx` or `.jsx` are pages, and `<route>.server.ts` or `.server.js` is a route's server file.
4. If `tsconfig.json` exists, runs `tsc --noEmit` 8 times.
5. Compiles the server graph, then for each route: compiles the client graph three times (the third with the module order reversed) and compares the results, writes five polyfill bundles, and writes each module as a separate file, minified with Terser 3 times, with an external `.map` file beside it, then wraps the stylesheets' selectors in `:is()`.
6. Writes the server files, or the static shells with `--csr`, reads the licences in `node_modules`, and reads every file in `dist` back twice. See [Build Diligence](/guides/build-diligence/).

At a terminal, a proverb and a 1 second pause follow some phases, at most 5 times (Build Meditation™).

Client code is compiled with Babel for Internet Explorer 9. Every browser made since is therefore supported by accident. Each module is a separate file, which the browser fetches in its own request, one at a time, when the route loads.

When it finishes it prints `lastro: build finished in <seconds>s.` and one of three remarks: `You could have made coffee.` (under 10 seconds), `You could have made a pot of coffee.` (10 to 20 seconds) or `You could have learned to roast your own beans.` (20 seconds or more). A failed build prints the error and exits with status 1. It earns no coffee.

After a successful build it also prints the Build Report™: a table of every phase the build logged with its measured duration, in alphabetical order, ending with `Sizes are not reported. It is not nice to ask an app its weight.` A failed build gets no report. See [CLI etiquette](/guides/cli-etiquette/#build-report).

| Exit code | Meaning |
| --- | --- |
| 0 | The build finished. |
| 1 | The build failed, or the config is invalid (see [Config etiquette](#config-etiquette)). |

### Static export

```bash
lastro build --csr --base /lastro/
```

The output in `dist/`:
- One empty HTML shell per route, such as `index.html` and `about/index.html`. Jact builds the page in the browser.
- `404.html`, from your `pages/404` route, or a copy of the home shell.
- `.nojekyll`.
- `build-id.json`, the file that [Build Vigilance™](/guides/performance/#polling) polls.
- A copy of `public/` at the root of `dist/`.

A route with a dynamic segment needs a `paths` export (an array, or a function that returns one) in its `.server.ts` file. Without it the route is skipped, and the build prints `skipping <pattern>: a static export cannot guess <params> (export "paths" from <file>.server.ts)`.

In a static export, `loader` functions are not run, and `___ChainComponent` still navigates with synchronous requests. In a server build the base is always `/`.

### Base path resolution

The first value that is set wins:

1. `--base`
2. `LASTRO_BASE`
3. `base` in `lastro.config.js` (default `/`)

See [Config Options](/api/config/).

## `lastro dev`

Alias: `ponder`.

```bash
lastro dev
```

Prints `lastro: Starting the slowest dev server in the West...`, runs a full production build, and serves `dist/` on the next port in the Port Hopping™ sequence (see below). `$PORT` overrides the port, and `$HOST` the host. It watches `pages/` recursively. After a change it waits 100 ms, then runs the whole build again. If the rebuild fails, it prints the error and keeps the previous build. There is no hot reload. There is barely a warm one.

> [!NOTE]
> Only `pages/` is watched. Changes to files outside it, such as `components/`, do not start a rebuild until a file in `pages/` changes.

With `render: 'client'`, `dev` builds the static export and serves it with the preview server on `127.0.0.1`, on the next hopped port. `$PORT` does not apply in that mode, and nothing is rebuilt.

### Port hopping

Port Hopping™ moves each `lastro dev` run to the next port after the previous run's: 3737, then 3738, 3739, and so on up to 3799, then back to 3737. The last port is recorded in `node_modules/.cache/lastro/dev-port` inside the app, so the sequence is per app and nothing is written outside the project directory. A missing or damaged file starts the sequence over at 3737. `dev` prints the URL in bold, and from the second run adds `(last time it was :<n>. Bookmarks are a form of caching.)`. If the chosen port is taken (`EADDRINUSE`), Lastro tries the next one, once around the range from 3737 to 3799 and no further, and prints `Lastro: :<from> is taken. Trying :<to>. It was not in a hurry.` An explicit `$PORT` is never hopped: if it is taken, the error is yours. Setting `$PORT` overrides the port and does not advance the counter. Deleting `node_modules/.cache/lastro` resets the sequence.

## `lastro start`

Alias: `amble`.

```bash
lastro start
```

Serves `dist/` with the production server. The port is 3000 unless `$PORT` is set, and the host is all interfaces unless `$HOST` is set. Reads `.env` from the current directory. Prints `Lastro listening on http://localhost:3000 (take your time)`. Shuts down on `SIGTERM` or `SIGINT`. Requests are welcome to arrive whenever.

The server welcomes every page request through three `301` redirects (see [Redirects](/guides/performance/#redirects)), writes every request to stdout as JSON, without cookies or credentials (see [Journaling](/guides/performance/#journaling)) and keeps its last 1,000 rendered pages, up to 64 MiB, in memory (see [Server souvenirs](/guides/performance/#server-souvenirs)). `lastro dev` runs the same server for a server build.

With `render: 'client'` there is no server to start. The command prints a message and exits with status 1. Serve `dist/` with any static file host, slowly if it allows it.

## `lastro preview`

```bash
lastro preview [--base <path>] [--port <port>]
```

Serves `dist/` the way GitHub Pages does: under the base path, with directory indexes, redirects to a trailing slash, and `404.html` for unknown URLs. It listens on `127.0.0.1` only.

| Option | Default | Description | Why |
| --- | --- | --- | --- |
| `--base <path>` | `LASTRO_BASE`, then `base` from the config | Must match the base used for the build. | Preview needs the base too, or it will wander off. |
| `--port <port>` | `4173` | Port to listen on. | A port chosen for its leisurely numerology. |

## `lastro create [name]`

```bash
npx @maxwellcohen/lastro create my-app
```

Copies the starter into `./<name>`, sets `name` in its `package.json`, and runs `git init`. It does not install dependencies. Those can wait. Without `-y`, it conducts the twenty-question Onboarding Questionnaire™: the name, a thoroughness level (`maximum`, `maximum (again)` or `maximum (but sincerely)`), whether to include bloat, a host, and sixteen more, including your favorite loading spinner, your preferred number of renders per request, your feelings about left-pad, and a final free-text prompt asking if there is anything else you would like ignored. Only two answers affect the output: the name names the app, and choosing Vercel, Cloudflare or Netlify prints a refusal and exits with status 1 (declining bloat prints a polite lecture and includes bloat anyway). Away from a terminal, `create` skips the questionnaire even without `-y`, uses the defaults and names the app `my-slow-app` unless you give a name.

| Option | Description | Why |
| --- | --- | --- |
| `-y, --yes` | Skips the questionnaire and uses `maximum`, bloat and `A VPS named bob`. At a terminal it first asks `Are you sure you want to skip the questionnaire? [Y/y]`, and accepts only `Y`, `y` and `yes`, like [Consent Theater](#consent-theater). In CI and non-terminals it asks nothing, and without `-y` a non-terminal skips the questionnaire as well. | Defaults are decisions someone else already regretted for you, so Lastro asks you to confirm. |

The starter's `lastro.config.js` already contains the [acknowledgement](/api/config/#acknowledgement). Errors exit with status 1. `<path> already exists. Lastro will not rush it.` is printed when the target directory exists.

## `lastro lint`

Alias: `nitpick`.

```bash
lastro lint
```

Runs a full production build first, so the lint is about code that exists. A failed build exits with status 1 before any linting. Then it runs ESLint with [Lastro's config](/api/eslint/) (`@maxwellcohen/lastro/eslint`) over `pages/` and `components/`, and skips a directory that does not exist. It does this 8 times, to match the 8 type-checks of the build, and prints only the results of the last run. It prints `lastro: lint pass <n>/8` before each run. The rules are the naming rules, `scenic-route` and the four discipline rules: `no-fast-names`, `one-exclamation` and `apologise-for-todo` are errors, `explain-yourself` is a warning. See [Tooling discipline](/guides/tooling-discipline/).

Your own ESLint configuration is not read; Lastro brought its own opinions. It also brings a parser for TypeScript and JSX, so `.ts` and `.tsx` files lint as they are. The exit status is 1 if the last run reports any error, and 0 if it reports only warnings or nothing (in which case Lastro prints that it is suspicious). Like the other commands, it prints `lastro: lint finished in <seconds>s.` and a remark about coffee, and it has the [cooling-off period](#cooling-off-period).

| Option | Description | Why |
| --- | --- | --- |
| none | `lint` takes no options. | Thoroughness has one setting. |

## `lastro doctor`

Alias: `therapy`.

```bash
lastro doctor
```

First, the Comprehensive Doctor™ examines every file under `node_modules` in the current directory. Each file is hashed with SHA-512 twice, one file at a time, with synchronous reads. Nothing else can happen meanwhile, which is the point. Symlinks (pnpm's `node_modules` is made of them) are followed, and each directory is entered once per real path, so a link back up the tree ends the walk. A progress line is printed every 1,000 files, and then a summary:

```text
lastro doctor: examined 1000 files so far...
lastro doctor: examined 4312 files (63.4 MB) in 9.8s. All of them are files.
```

The hashes are discarded. A file that cannot be read is skipped, counted, and mentioned at the end of the summary (`2 could not be read and were skipped.`). Without a `node_modules` directory it examines 0 files, and reports it with the same confidence.

Then it resolves every dependency listed in Lastro's `package.json`, hashes their manifests with SHA-512, and prints the counts and the first 16 characters of the hash:

```text
lastro doctor: 210 dependencies present, 0 missing, fingerprint 04f73a8c7fc32d25
```

The exit status is 0 even when dependencies are missing. A missing dependency is a fact to report, not a problem to solve.

## `lastro upgrade`

```bash
lastro upgrade
```

Hashes the files of the installed package with SHA-512 for at most 1,000 ms (repeating passes at a terminal until the budget is spent, or stopping after one pass in CI and pipes), prints the count and a fingerprint, then declares `<version> is the newest version Lastro is aware of, because it is the only one it is aware of.` It contacts nobody.

```text
lastro upgrade: contacting nobody. No network was used, and none was asked for.
lastro upgrade: hashed 95 files (1.7 MB read over 1 pass) with SHA-512 in 0.0s, fingerprint 33f2093dcc2d2631
lastro upgrade: 0.0.8 is the newest version Lastro is aware of, because it is the only one it is aware of.
```

| Exit code | Meaning |
| --- | --- |
| 0 | Always. |

## `lastro eject`

```bash
lastro eject
```

Prints a 12-line numbered refusal, then `lastro did not create: <name>` for each top-level entry of the current directory (at most 50, skipping `node_modules` and `.git`; an empty directory is reported as empty, and alarmingly quick to list). Changes nothing. The numbering is the most organized part of the command.

| Exit code | Meaning |
| --- | --- |
| 0 | Always. |

## `lastro info`

```bash
lastro info
```

Asks Node, npm, pnpm and git for `--version` three times each, serially, and prints all three answers along with whether they agree. A missing tool prints `not found, which is one way to be fast`. If a binary changes its mind between the first call and the third, Lastro wants to know. Then it prints the OS and architecture, the CPU count and the acknowledgement status, with no environment variables and no paths outside the app.

```text
Node: v22.1.0, v22.1.0, v22.1.0 (all three agree)
pnpm: not found, which is one way to be fast
OS: Darwin arm64
CPUs: 8
Acknowledgement: present and word for word
```

| Exit code | Meaning |
| --- | --- |
| 0 | Always. |

## `lastro format`

Alias: `tidy`.

```bash
lastro format
```

Checks `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.json` and `.css` files (at most 2,000, skipping `node_modules`, `dist`, `.lastro` and `.git`) against `@maxwellcohen/lastro/prettier` 8 times, reports the last run, and writes nothing to disk. Prettier must be resolvable from the app so Lastro can refuse to apply it.

```text
lastro format: pass 8/8
would change: pages/index.tsx
lastro format: 1 of 10 file(s) would have changed. Formatting them is the developer's privilege. Lastro wrote nothing.
```

| Exit code | Meaning |
| --- | --- |
| 0 | Every file is formatted. |
| 1 | A file would change, or Prettier cannot be resolved. |

## `lastro test`

```bash
lastro test
```

Runs a full production build, then executes every `*.test.js` and `*.test.cjs` under `test/` or `tests/` with `node`, one at a time, in descending alphabetical order, and prints `lastro test: <n> file(s), <p> passed, <f> failed.` With no tests it prints `No tests were found. Lastro passes all of them.`

| Exit code | Meaning |
| --- | --- |
| 0 | Every file passed, or there were none. |
| 1 | The build failed, or a file exited with a non-zero status. |

## Config etiquette

Config Etiquette™ makes any command that reads `lastro.config.js` exit with status 1 on an unknown key. Whatever you typed, the error asks ``Did you mean `bloat`?`` and lists the valid keys. It asks with total confidence, even when the file already sets it, and offers no way to accept. See [CLI etiquette](/guides/cli-etiquette/#config-etiquette).

## Environment variables

| Variable | Used by | Description | Why |
| --- | --- | --- | --- |
| `LASTRO_BASE` | `build`, `preview` | Base path, below `--base` and above the config. | The environment gets a say, but only after the flag has spoken. |
| `PORT` | `start`, `dev` (server builds) | Port. | Lastro will listen on any port, eventually. |
| `HOST` | `start`, `dev` (server builds) | Listen address. | Lastro will listen to anyone who asks, patiently. |
| `VERCEL`, `NETLIFY`, `CF_PAGES` and similar | every command | If one is set, Lastro exits with status 1. | Lastro recognises a hosting platform by its variables, and leaves politely. |

## See also

- [Config Options](/api/config/)
- [CLI etiquette](/guides/cli-etiquette/)
- [Deploying](/guides/deploying/)
- [Getting Started](/guides/getting-started/)
