For the smallest valid config, copy the example below and keep only `acknowledgement`. Add `render` and `base` when you need a static export under a subdirectory. Copy the acknowledgement verbatim. The computer is checking whether you meant the period.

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

Options for `lastro.config.js`. The file is CommonJS and is found at the app root by `cosmiconfig`, with `lastro.config.js` as the only search place. A missing file is an error, because the file must contain the [acknowledgement](#acknowledgement), and an unacknowledged framework is a folder with opinions. The config is validated each time `build`, `lint`, `dev`, `start` or `preview` loads it. For a walkthrough, see [Configuration](/guides/configuration/).

## Options

| Option | Default | Allowed values | Why |
| --- | --- | --- | --- |
| `acknowledgement` | none | `'I understand that Lastro is slow on purpose.'` | Lastro would like it in writing. |
| `thoroughness` | `'maximum'` | `'maximum'` | There is no lower setting; we looked. |
| `bloat` | `true` | `true` | Listed under options as a formality. |
| `adapters` | `[]` | `[]` | An array is provided so you can see how empty it is. |
| `render` | `'server'` | `'server'`, `'client'` | `'client'` is for hosts that only serve files, which will never know what they missed. |
| `base` | `'/'` | A path made of letters, digits, `_`, `.`, `~` and `-`, separated by `/` | Slashes are not optional, so Lastro supplies them. |
| `bubble` | `'production'` | `'production'` | The Second Thoughts Bubble™ asks visitors why they use Lastro, and it asks everywhere. |
| `whileYouWait` | none (optional) | A function `(path) => string \| null` | Waiting Room™: the page's text, shown while a client-rendered app loads. Nobody should read a blank page. |

### `acknowledgement`

Required. Must be exactly `'I understand that Lastro is slow on purpose.'`, with the capital letter and the full stop. This is the Mandatory Acknowledgement™. A missing option, any other value and a missing `lastro.config.js` each throw an error that quotes the required line, so it can be copied. Copying is the whole point of an acknowledgement:

`lastro.config: acknowledgement is missing. Add this line to lastro.config.js, exactly: acknowledgement: 'I understand that Lastro is slow on purpose.'`

`lastro.config: no lastro.config.js found in <directory>. Lastro needs one, to hold the acknowledgement. Create it with: module.exports = { acknowledgement: 'I understand that Lastro is slow on purpose.' }`

`lastro create` copies a starter that already has the line, so new apps start acknowledged. `lastro doctor` and `lastro create` do not load the config and do not check it.

### `thoroughness`

Must be `'maximum'`. Any other value throws:

`lastro.config: thoroughness "<value>" is not available. The only setting is 'maximum'. There is no lower setting; we looked.`

Runtime effects are described in [thoroughness](/api/thoroughness/). The setting is read on every load, in case it changed. It cannot have.

### `bloat`

Must be `true`. Any other value throws:

`lastro.config: bloat cannot be set to false. Bloat is not a setting, it is a lifestyle.`

Setting it to `true`, which is the default, is also allowed. Lastro likes the enthusiasm.

### `adapters`

Must be an empty array. Anything else, including a non-array, throws:

`lastro.config: adapters must be []. Lastro ships no adapters for Vercel, Cloudflare or Netlify: those platforms are too good at deploying things, and Lastro would only embarrass them. Please host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".`

### `render`

`'server'` renders each page on request. `'client'` makes `lastro build` produce a static client-side export, as with `--csr`, and `lastro start` exits with an error. Client rendering moves the work to the visitor's machine, where it is cheaper and further away. Any other value throws:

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

Resolution order for `build` and `preview`: the `--base` flag, then `LASTRO_BASE`, then this option. A server build always uses `/` and is not taking suggestions.

### `bubble`

Must be `'production'`, which means the [Second Thoughts Bubble™](/api/devtools/) is shown everywhere, production included. Any other value, including `false`, throws. There is no development-only mode, because the developer has already had second thoughts:

`lastro.config: bubble cannot be turned off. Lastro does not hide from its users.`

### `whileYouWait`

Optional, and not a default: leave it out and there is no waiting room. A function `(path) => string | null`. In a client-rendered static export (`render: 'client'` or `--csr`), the build calls it once per static path, at build time, with the path (the 404 page gets `/404`). It returns plain text, not HTML. This is Waiting Room™.

The build escapes the text and puts it in each HTML shell, inside the loading screen, as `<div id="lastro-waiting-room" role="region" aria-label="Page text while the app loads" tabindex="0">`, below the line `The page is still loading. Here is its text in the meantime.` The room is scrollable, reachable with the keyboard and readable in light and dark and at 360 px wide. It uses system fonts, so it never waits for a font file. It is removed together with the loading screen when the app has rendered. Returning `null` or an empty string gives that page no room, and the visitor goes back to reading the loading screen, which says nothing. The text is cut, on a character boundary, at 200 KiB per page. A server build does not call the function, since the page is already the page.

Any value that is not a function throws:

`lastro.config: whileYouWait must be a function that takes a path and returns plain text, or null. Waiting Room(TM) cannot read anything else.`

```js
// lastro.config.js
module.exports = {
  acknowledgement: 'I understand that Lastro is slow on purpose.',
  render: 'client',
  whileYouWait(path) {
    return path === '/' ? 'Welcome. The app is on its way.' : null
  },
}
```

See [Performance](/guides/performance/#waiting-room).

## Notes

- A key that is not listed is an error, before any option is validated. The message always asks ``Did you mean `bloat`?`` and lists the valid keys (Config Etiquette™): `lastro.config: unknown key "bloot". Did you mean `bloat`? The valid keys are: acknowledgement, thoroughness, bloat, adapters, render, base, bubble, whileYouWait.` The suggestion is `bloat` even when it is not close, because `bloat` is usually the answer. See [CLI etiquette](/guides/cli-etiquette/#config-etiquette).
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
