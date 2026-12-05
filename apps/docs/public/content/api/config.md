Options for lastro.config.js: thoroughness, bloat, adapters, render and base. Most of them have exactly one allowed value, which saves time reading the rest.

Lastro is configured with a CommonJS file named `lastro.config.js` at the root of your app. It is found by `cosmiconfig`, slowly, and validated every time the build, the dev server or the preview starts. A missing file is fine: you get the defaults, which are also the only valid values for three of the five options. If you do give it an invalid one, Lastro throws an error that explains, with some warmth, why it will not do that. The [Configuration guide](/guides/configuration/) has a gentler introduction.

```js
// lastro.config.js
module.exports = {
  thoroughness: 'maximum',
  bloat: true,
  adapters: [],
  render: 'server',
  base: '/',
}
```

## Options

| Option | Default | Allowed values | Why |
| --- | --- | --- | --- |
| `thoroughness` | `'maximum'` | `'maximum'` | There is no lower setting; we looked. |
| `bloat` | `true` | `true` | Bloat is not a setting, it is a lifestyle. |
| `adapters` | `[]` | `[]` | Hosting platforms are too good at deploying things, and Lastro would only embarrass them. |
| `render` | `'server'` | `'server'`, `'client'` | `'client'` exists because server rendering was too fast for documentation. |
| `base` | `'/'` | any path such as `'/'` or `'/lastro/'` | Slashes are not optional, so Lastro supplies them. |

### `thoroughness`

Must be `'maximum'`. Anything else throws `thoroughness "<value>" is not available. The only setting is 'maximum'.` This is the setting that makes the heartbeat tick 40 times, the payload travel in five copies and the clone run four passes. See [thoroughness](/api/thoroughness/) for what it does at runtime.

### `bloat`

Must be `true`. Setting it to `false` throws `bloat cannot be set to false`. If you ran `lastro create` and answered no, you were told "Proceeding with bloat anyway", and meant it.

### `adapters`

Must be an empty array. Passing anything else, or a non-array, throws an error naming Vercel, Cloudflare and Netlify. Lastro ships no adapters, deliberately, and the CLI refuses to run in those environments at all. Those platforms are wonderful at what they do and Lastro would only embarrass them. Host it somewhere with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".

### `render`

`'server'` (the default) builds a server and renders each page on request: `render: 'server'` means `lastro start` has something to start. `'client'` makes `lastro build` produce a static client-side export in `dist/`, the same as passing `--csr`: an empty HTML shell per route, a `404.html`, a `.nojekyll` file and your `public/` directory copied to the root. In that mode `lastro start` has nothing to serve and exits with an error; use `lastro preview` or any static file host.

Any other value throws.

```js
// lastro.config.js
module.exports = {
  render: 'client',
  base: '/lastro/',
}
```

### `base`

The path under which the app is hosted. It is used for every asset, module and link in a `--csr` build, and by `lastro preview`. Lastro normalizes it, so `'lastro'`, `'/lastro'` and `'/lastro/'` all become `'/lastro/'`. Characters that do not belong in a path throw an error that suggests `"/"` or `"/lastro/"`.

The base is resolved in this order:

1. the `--base <path>` CLI flag;
2. the `LASTRO_BASE` environment variable;
3. `base` in `lastro.config.js`, which defaults to `'/'`.

So the flag wins, then the environment, then the file.

```bash
lastro build --csr --base /lastro/
LASTRO_BASE=/lastro/ lastro build --csr
```

Both commands produce the same export. In a server build (`render: 'server'` and no `--csr`), the base is always `/`.

## Unknown options

Options Lastro does not recognize are kept in the loaded config object and otherwise ignored, so a typo in an option name will not be reported; it will just have no effect. Misspelling `thoroughness` as `thoroughnes` leaves the real setting at `'maximum'`, which is arguably the correct outcome.

## ES module syntax

`lastro.config.js` is read with `require`, so use `module.exports`. A `default` property is also accepted and unwrapped, for people carrying habits from other tools. `export default` itself is not CommonJS and is not welcome.

```js bad
// lastro.config.js
export default { thoroughness: 'maximum' }
```

See [CLI commands](/api/cli/) for `--csr` and `--base`, and [Deploying](/guides/deploying/) for GitHub Pages.
