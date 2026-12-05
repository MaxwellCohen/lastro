Configure Lastro in lastro.config.js. Every option has one acceptable value, except render and base, which are allowed to have opinions.

Lastro is configured with a CommonJS file at the root of your project. There are five options. Three of them have exactly one valid value, which makes this the shortest and most decisive configuration guide in the ecosystem.

## The Config File

Create `lastro.config.js` next to `package.json`. It must use `module.exports`; an ESM `export` in a `.js` config file does not belong here, because Lastro is CommonJS only. This is the starter's file with the two newer options added:

```js
// lastro.config.js
module.exports = {
  // Thoroughness: 'maximum' is the only setting. There is no lower setting; we looked.
  thoroughness: 'maximum',
  // Bloat is not a setting, it is a lifestyle. Setting this to false is an error.
  bloat: true,
  // No adapters for Vercel, Cloudflare or Netlify.
  adapters: [],
  // 'server' (the default) renders on request; 'client' exports a static site.
  render: 'server',
  // The path the site is served from.
  base: '/',
}
```

Omitted options take their defaults, so an empty `module.exports = {}` is a valid and slightly smug configuration. Only the file name `lastro.config.js` is searched for, and it is loaded with cosmiconfig, which finds it slowly.

## Options

| Option | Default | Valid values | Why |
| --- | --- | --- | --- |
| `thoroughness` | `'maximum'` | `'maximum'` | There is no lower setting; we looked. |
| `bloat` | `true` | `true` | Bloat is not a setting, it is a lifestyle. |
| `adapters` | `[]` | `[]` | Lastro would only embarrass the platforms that have adapters. |
| `render` | `'server'` | `'server'`, `'client'` | Server rendering was too fast for documentation, so there is a second choice. |
| `base` | `'/'` | any path made of letters, digits, `.`, `_`, `~` and `-` | A site has to live somewhere, even Lastro's. |

### `thoroughness`

The only value is `'maximum'`. Anything else stops the build:

```text
lastro.config: thoroughness "minimum" is not available. The only setting is 'maximum'. There is no lower setting; we looked.
```

### `bloat`

Must be `true`:

```text
lastro.config: bloat cannot be set to false. Bloat is not a setting, it is a lifestyle.
```

### `adapters`

Must be an empty array. Lastro ships no adapters for Vercel, Cloudflare or Netlify, because those platforms are too good at deploying things. Passing anything else fails with:

```text
lastro.config: adapters must be []. Lastro ships no adapters for Vercel, Cloudflare or Netlify: those platforms are too good at deploying things, and Lastro would only embarrass them. Please host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".
```

GitHub Pages is not one of the three, and is humble enough to host us; see [Deploying](/guides/deploying/).

### `render`

`'server'` (the default) means `lastro start` renders every request: three renders per page, five copies of the hydration payload, uncached Brotli 11. `'client'` means client-side rendering for static export: the build emits plain static files, every route's HTML is an empty shell (`<div id="root"></div>` plus a `noscript` that says "Lastro docs require JavaScript. A lot of it."), and Jact renders the page in the browser. `404.html` is a copy of the shell, a `.nojekyll` file is written, and `public/` is copied to the output root.

Any other value fails:

```text
lastro.config: render "edge" is not available. Choose 'server' or 'client'. ('client' because server rendering was too fast for documentation.)
```

### `base`

The path your site is served from. The default `'/'` is right for a site at the root of a domain. A GitHub Pages project site lives at `https://<user>.github.io/<repo>/`, so its base is `'/<repo>/'`. Lastro normalizes the value to start and end with a slash, so `'lastro'`, `'/lastro'` and `'/lastro/'` are the same setting. Query strings, spaces and other adventures are rejected:

```text
lastro.config: base "not a path?" is not a path. Try "/" or "/lastro/". Lastro will add the missing slashes, it is that kind of framework.
```

Links made with `___ChainComponent` prefix root-relative hrefs with the base; see [Routing](/guides/routing/).

## Command-Line Flags and Environment

The two newer options can be set without editing the file, which is handy for CI:

| Setting | Flag or variable | Example | Why |
| --- | --- | --- | --- |
| `render: 'client'` | `--csr` | `lastro build --csr` | Static export deserves a short flag, and this one is three letters. |
| `base` | `--base <path>` | `lastro build --base /lastro/` | The sub-path is a deployment fact, not a code fact. |
| `base` | `LASTRO_BASE` | `LASTRO_BASE=/lastro/ lastro build` | Environments like to override things, and Lastro lets them. |

The usual static export for this documentation site is:

```bash
lastro build --csr --base /lastro/
```

The same thing as an environment variable, which is convenient in a CI workflow:

```bash
LASTRO_BASE=/lastro/ lastro build --csr
```

A flag or variable overrides the `base` in the config file, and `--csr` selects `render: 'client'`. Leave them out and you get a regular server build.

## Related Environment Variables

- `PORT` sets the port for `lastro start` (default `3000`). `lastro dev` listens on `3737`.
- A `.env` file in the project root is loaded with dotenv during `lastro build`.
- The host guard watches variables such as `VERCEL`, `CF_PAGES` and `NETLIFY`. If any is set, `lastro build`, the server entry and the postinstall step exit non-zero, out of respect. The check never fires on your local machine.

## Where Next

Put the settings to work in [Getting Started](/guides/getting-started/), or ask the build what it thinks in [Deploying](/guides/deploying/). If you were hoping for a `fast: true` option, Lastro has checked: there is no such setting, and it looked twice.
