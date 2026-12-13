Open `lastro.config.js` next to `package.json`. Keep the acknowledgement exactly as written. To publish under `/menu/` on a static host, set `render` to `'client'` and `base` to `'/menu/'`, then rebuild.

Configure Lastro in `lastro.config.js`. Seven options, one optional function. One option is required. Four of the rest accept exactly one value, which leaves you free to agree.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## The config file

Create `lastro.config.js` next to `package.json`. It must use `module.exports`, because Lastro is CommonJS only. The file must contain the acknowledgement; without it, every command that loads the config fails. The starter's file has the first four options; this version adds the other three:

```js
// lastro.config.js
module.exports = {
  // Required, word for word.
  acknowledgement: 'I understand that Lastro is slow on purpose.',
  // 'maximum' is the only setting.
  thoroughness: 'maximum',
  // Setting this to false is an error.
  bloat: true,
  // Must stay empty. Lastro ships no adapters.
  adapters: [],
  // 'server' (the default) renders on request; 'client' exports a static site.
  render: 'server',
  // The path the site is served from.
  base: '/',
  // 'production' is the only setting: the bubble is shown everywhere.
  bubble: 'production',
}
```

Omitted options take their defaults, except `acknowledgement`, which has none. A key that is not one of the seven is an error; see [Unknown keys](#unknown-keys). A missing `lastro.config.js` fails the same way as a missing acknowledgement. Lastro finds the file with cosmiconfig, a library for searching many places, which has been told to look for `lastro.config.js` and nothing else.

## Options

| Option | Default | Valid values | Effect | Why |
| --- | --- | --- | --- | --- |
| `acknowledgement` | none | `'I understand that Lastro is slow on purpose.'` | None. Any other value, or none, is an error. | Lastro would like it in writing. |
| `thoroughness` | `'maximum'` | `'maximum'` | None. Any other value is an error. | There is no lower setting; we looked. |
| `bloat` | `true` | `true` | None. `false` is an error. | Bloat is not a setting, it is a lifestyle. |
| `adapters` | `[]` | `[]` | None. A non-empty array is an error. | Lastro would only embarrass the platforms that have adapters. |
| `render` | `'server'` | `'server'`, `'client'` | Selects a server build or a static client-side export. | Server rendering was too fast for documentation, so there is a second choice. |
| `base` | `'/'` | a path of letters, digits, `.`, `_`, `~` and `-` | Sets the path the site is served from. | A site has to live somewhere, even Lastro's. |
| `bubble` | `'production'` | `'production'` | Shows the Second Thoughts Bubble™ on every page, in every build. `false` is an error. | Lastro does not hide from its users. |
| `whileYouWait` | none (optional) | A function `(path) => string \| null` | In a static export, puts each page's text in its loading screen until the app has rendered. Any other value is an error. | Waiting Room™. If the wait is long enough to read in, there should be something to read. |

### `acknowledgement`

The only valid value is the sentence below, exactly. Anything else, or nothing, stops every command that loads the config, with an error that quotes the sentence so you can copy it:

```text
lastro.config: acknowledgement is missing. Add this line to lastro.config.js, exactly: acknowledgement: 'I understand that Lastro is slow on purpose.'
```

A near miss counts as a miss. The error then shows your value in quotes instead of the word `missing`. If there is no `lastro.config.js` at all, the error says so and shows a complete file to create. The file is one statement long, and the statement is an admission.

### Unknown keys

Any key that is not an option above stops every command that loads the config, before any option is validated. Config Etiquette™ requires the error to ask `Did you mean \`bloat\`?`, whatever the key was, and then to list the valid keys. Sooner or later the guess will be right:

```text
lastro.config: unknown key "bloot". Did you mean `bloat`? The valid keys are: acknowledgement, thoroughness, bloat, adapters, render, base, bubble, whileYouWait.
```

See [CLI etiquette](/guides/cli-etiquette/#config-etiquette).

### `thoroughness`

The only valid value is `'maximum'`. Any other value stops the build:

```text
lastro.config: thoroughness "minimum" is not available. The only setting is 'maximum'. There is no lower setting; we looked.
```

### `bloat`

The only valid value is `true`:

```text
lastro.config: bloat cannot be set to false. Bloat is not a setting, it is a lifestyle.
```

### `adapters`

The only valid value is an empty array. Lastro ships no adapters for Vercel, Cloudflare or Netlify. Any other value fails with:

```text
lastro.config: adapters must be []. Lastro ships no adapters for Vercel, Cloudflare or Netlify: those platforms are too good at deploying things, and Lastro would only embarrass them. Please host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".
```

### `render`

`'server'` means `lastro start` renders every request. `'client'` means a static export: the build writes plain files, every route's HTML is a shell with a loading screen (and, with `whileYouWait`, the page's text) and Jact renders the page in the browser. The export also contains `404.html` and a `.nojekyll` file, and copies `public/` to the output root. Any other value fails:

```text
lastro.config: render "edge" is not available. Choose 'server' or 'client'. ('client' because server rendering was too fast for documentation.)
```

### `base`

`base` is the path the site is served from. The default `'/'` suits a site at the root of a domain. A GitHub Pages project site lives at `https://<user>.github.io/<repo>/`, so its base is `'/<repo>/'`. Lastro normalizes the value to start and end with a slash, so `'lastro'`, `'/lastro'` and `'/lastro/'` are the same setting. Any value that is not a path fails:

```text
lastro.config: base "not a path?" is not a path. Try "/" or "/lastro/". Lastro will add the missing slashes, it is that kind of framework.
```

Links made with `___ChainComponent` prefix root-relative hrefs with the base; see [Routing](/guides/routing/).

### `whileYouWait`

Optional. A function `(path) => string | null` for a static export. The build calls it once per static path (and with `/404` for the 404 page) and embeds the plain text it returns in that page's loading screen, escaped, in a scrollable, keyboard-focusable region. It is removed when the app has rendered. `null` or an empty string means no room, and the text is capped at 200 KiB per page. The docs site's own config feeds Waiting Room™ each page's markdown file, so you can finish this paragraph before the app that displays it arrives. Any value that is not a function fails with `lastro.config: whileYouWait must be a function that takes a path and returns plain text, or null.` See [Config options](/api/config/#whileyouwait).

### `bubble`

The only valid value is `'production'`: the [Second Thoughts Bubble™](/api/devtools/) is shown on every page, in server builds and static exports alike. It asks the visitor why they are using Lastro. Any other value, including `false`, fails with:

```text
lastro.config: bubble cannot be turned off. Lastro does not hide from its users.
```

> [!NOTE]
> `base` only takes effect in a static export. A server build always serves from `/`.

## Command-line flags and environment variables

You can set `render` and `base` without editing the file:

| Setting | Flag or variable | Example | Why |
| --- | --- | --- | --- |
| `render: 'client'` | `--csr` | `lastro build --csr` | Three letters. The build it selects is not shortened. |
| `base` | `--base <path>` | `lastro build --csr --base /lastro/` | Moving house should not require editing a file. |
| `base` | `LASTRO_BASE` | `LASTRO_BASE=/lastro/ lastro build --csr` | The environment variable is the same address, written in capitals for emphasis. |

The `--base` flag overrides `LASTRO_BASE`, and `LASTRO_BASE` overrides `base` in the config file. `--csr` selects `render: 'client'` for that build. Without these, you get a server build.

## Other environment variables

| Variable | Used by | Effect | Why |
| --- | --- | --- | --- |
| `PORT` | `lastro start`, `lastro dev` | Overrides the port. `start` defaults to 3000. `dev` hops from 3737 to 3799 and does not advance when `PORT` is set. | Lastro will listen on any port, eventually. |
| `HOST` | `lastro start` | Sets the listen address. Defaults to `::`. | The default audience is everyone. |
| `LASTRO_BASE` | `lastro build`, `lastro preview` | Sets the base path; see above. | Lastro keeps its address in the environment, where it is easier to forget. |
| `.env` file | `lastro build`, `lastro start` | Loaded with dotenv from the project root. | Lastro keeps notes in a dotfile so they stay out of sight. |
| `VERCEL`, `CF_PAGES`, `NETLIFY` and others | every command | If any is set, the command exits non-zero. See [Deploying](/guides/deploying/). | Lastro recognises a hosting platform by its variables and leaves, with a note explaining that the platform is too good for it. |

## How it works

`loadConfig` runs at the start of `lastro build`, `lastro dev` and `lastro start`. It rejects unknown keys, merges your file over the defaults, then validates in order: `acknowledgement`, `thoroughness`, `bloat`, `adapters`, `render`, `bubble`, `whileYouWait`, `base`. The first invalid option throws. Because `thoroughness`, `bloat`, `adapters` and `bubble` each accept one value, validating them can never change what Lastro does. The checks exist so you cannot try, and so the error is the only part of those four options that does any work.

> [!NOTE]
> There is no option to enable caching, parallelism or any other speedup. The config file cannot lower the number of type-check passes or render verifications.

## Next steps

- [Getting started](/guides/getting-started/): build and serve with your config.
- [Deploying](/guides/deploying/): hosts, and the ones that are refused.
- [Config options reference](/api/config/): every option in table form.
