```js
// lastro.config.js
module.exports = {
  acknowledgement: 'I understand that Lastro is slow on purpose.',
  thoroughness: 'maximum',
  bloat: true,
  adapters: [],
  render: 'server',
  base: '/',
  bubble: 'production',
}
```

Options for `lastro.config.js`. The file is CommonJS and is found at the app root by `cosmiconfig`, with `lastro.config.js` as the only search place. A missing file is an error, because the file must contain the [acknowledgement](#acknowledgement). The config is validated each time `build`, `lint`, `dev`, `start` or `preview` loads it. For a walkthrough, see [Configuration](/guides/configuration/).

## Options

| Option | Default | Allowed values | Why |
| --- | --- | --- | --- |
| `acknowledgement` | none | `'I understand that Lastro is slow on purpose.'` | Lastro would like it in writing. |
| `thoroughness` | `'maximum'` | `'maximum'` | There is no lower setting; we looked. |
| `bloat` | `true` | `true` | Bloat is not a setting, it is a lifestyle. |
| `adapters` | `[]` | `[]` | Lastro would only embarrass the platforms that have adapters. |
| `render` | `'server'` | `'server'`, `'client'` | `'client'` exists because server rendering was too fast for documentation. |
| `base` | `'/'` | A path made of letters, digits, `_`, `.`, `~` and `-`, separated by `/` | Slashes are not optional, so Lastro supplies them. |
| `bubble` | `'production'` | `'production'` | The Second Thoughts Bubble™ asks visitors why they use Lastro, and it asks everywhere. |

### `acknowledgement`

Required. Must be exactly `'I understand that Lastro is slow on purpose.'`, with the capital letter and the full stop. This is the Mandatory Acknowledgement™. A missing option, any other value and a missing `lastro.config.js` each throw an error that quotes the required line, so it can be copied:

`lastro.config: acknowledgement is missing. Add this line to lastro.config.js, exactly: acknowledgement: 'I understand that Lastro is slow on purpose.'`

`lastro.config: no lastro.config.js found in <directory>. Lastro needs one, to hold the acknowledgement. Create it with: module.exports = { acknowledgement: 'I understand that Lastro is slow on purpose.' }`

`lastro create` copies a starter that already has the line, so new apps start acknowledged. `lastro doctor` and `lastro create` do not load the config and do not check it.

### `thoroughness`

Must be `'maximum'`. Any other value throws:

`lastro.config: thoroughness "<value>" is not available. The only setting is 'maximum'. There is no lower setting; we looked.`

Runtime effects are described in [thoroughness](/api/thoroughness/).

### `bloat`

Must be `true`. Any other value throws:

`lastro.config: bloat cannot be set to false. Bloat is not a setting, it is a lifestyle.`

### `adapters`

Must be an empty array. Anything else, including a non-array, throws:

`lastro.config: adapters must be []. Lastro ships no adapters for Vercel, Cloudflare or Netlify: those platforms are too good at deploying things, and Lastro would only embarrass them. Please host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".`

### `render`

`'server'` renders each page on request. `'client'` makes `lastro build` produce a static client-side export, as with `--csr`, and `lastro start` exits with an error. Any other value throws:

`lastro.config: render "<value>" is not available. Choose 'server' or 'client'. ('client' because server rendering was too fast for documentation.)`

```js
// lastro.config.js
module.exports = {
  render: 'client',
  base: '/lastro/',
}
```

### `base`

The path under which the app is hosted. It is used for assets, modules and links in a static export, and by `lastro preview`. It is normalized, so `'lastro'`, `'/lastro'` and `'/lastro/'` all become `'/lastro/'`. A value that is not a string or contains other characters throws:

`lastro.config: base "<value>" is not a path. Try "/" or "/lastro/". Lastro will add the missing slashes, it is that kind of framework.`

Resolution order for `build` and `preview`: the `--base` flag, then `LASTRO_BASE`, then this option. A server build always uses `/`.

### `bubble`

Must be `'production'`, which means the [Second Thoughts Bubble™](/api/devtools/) is shown everywhere, production included. Any other value, including `false`, throws:

`lastro.config: bubble cannot be turned off. Lastro does not hide from its users.`

## Notes

- A key that is not listed is an error, before any option is validated. The message always asks ``Did you mean `bloat`?`` and lists the valid keys (Config Etiquette™): `lastro.config: unknown key "bloot". Did you mean `bloat`? The valid keys are: acknowledgement, thoroughness, bloat, adapters, render, base, bubble.` See [CLI etiquette](/guides/cli-etiquette/#config-etiquette).
- The loader uses `require`. If the exported object has a `default` property, that property is used.
- `export default` is not CommonJS, and `lastro.config.js` with it fails to load.

```js bad
// lastro.config.js
export default { thoroughness: 'maximum' }
```

## Removed APIs

None.

## See also

- [CLI Commands](/api/cli/)
- [Configuration](/guides/configuration/)
- [Deploying](/guides/deploying/)
