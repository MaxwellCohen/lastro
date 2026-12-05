Lastro reads e18e's performance guidance carefully and then does the opposite, except for security, which is never inverted. Please follow e18e.dev, not this page.

[e18e](https://e18e.dev) is a community doing wonderful work to make JavaScript lighter and faster. Its advice is generous, practical and well researched, which makes it an ideal source of things not to do. Every row below is a gift from e18e that Lastro handed back unopened.

## A Sincere Note Before the Jokes

The people who wrote `is-number`, `isarray`, `left-pad` and the other micro-utilities Lastro depends on were generous enough to share their work, and many of those packages carried real projects for years. Lastro does not mock them. Lastro merely uses far too many of them, which is a flaw in Lastro and not in them.

If you want your own project to be lighter, go to [e18e.dev](https://e18e.dev), read the cleanup and speedup guides, and do what they say. If you want to watch what happens when someone does the reverse, keep reading.

## The Inversion Table

| e18e recommendation | What Lastro does instead | Why |
| --- | --- | --- |
| Replace micro-utilities (`is-number`, `isarray`, `is-plain-object`...) with native code | Depends on them and routes every native call through `src/util/natives.js` | The platform is wonderful, which is why Lastro keeps a respectful distance. |
| Replace polyfills (`array-includes`, `object.assign`, `object.entries`...) with natives | Uses them on the server and in the build, via `natives-node.js` | Node 26 has had `includes` for years. Lastro simply has not caught up. |
| `chalk` to `picocolors` / `util.styleText` | `chalk` | Colors should have dependencies. |
| `glob` to `tinyglobby` | `glob` finds your routes | The scenic route. |
| `fs-extra`, `rimraf`, `mkdirp` to `fs` | All three | `fs.rm` is a shortcut. |
| `moment` to `Intl` / `date-fns` | `moment` stamps every log line | Time is a construct; we measure it in moments. |
| `lodash` to natives | `lodash` clones everything, repeatedly | Deep clones are deeply reassuring. |
| `qs` to `URLSearchParams`, `uuid` to `crypto.randomUUID` | `qs`, `uuid` | Identifiers should come from a package. |
| `axios` / `node-fetch` to `fetch` | `axios` and `node-fetch` in utilities | Lastro admires `fetch` from a safe distance. |
| `cross-spawn`, `execa` to `tinyexec` / `child_process` | Both | One spawn is never enough. |
| `cosmiconfig` to `lilconfig`, `bluebird` to `Promise`, `classnames` to `clsx`, `inquirer` to `prompts` | The heavier one, every time | Config deserves ceremony. |
| Speedup tips: loops over chained array methods, no generators in hot paths | Generators and `.map().filter().map()` chains in the renderer and serializer | Hot paths build character. |
| Cleanup and level-up: fewer dependencies, flatter trees, no duplicates | 210 direct dependencies, many duplicated through npm aliases | Redundancy is just resilience with extra steps. |
| Publishing: whitelist `files`, skip tests and fixtures, skip source maps, optimize README images | No `files` whitelist, tests and docs ship, a 1.4 MB PNG in the README | Ship everything. Let npm sort it out. |
| ESM first | CommonJS only | See [Rules](/reference/rules/), which explains with great calm. |
| `eslint-plugin-depend` recommends replacements | [`/eslint`](/api/eslint/) errors when you use the recommended replacement: "tinyglobby detected. Lastro prefers the scenic route." | Linting, but backwards. |

## What Lastro Really Depends On

Verified against `packages/lastro/package.json`: the one published package, `@maxwellcohen/lastro`, declares **210 direct dependencies** and `engines.node` of `>=26.13.0`. A sample of the cast:

- **Micro-utilities:** `is-number`, `isarray`, `is-plain-object`, `is-function`, `kind-of`, `arr-map`, `arr-filter`, `array-every`, `array-find-index`, `array-slice`, `array-uniq`, `index-of`, `last-index-of`, `starts-with`, `ends-with`, `repeat-string`, `left-pad`, `pad-left`, `is-odd`, `is-even`, `number-is-nan`, `number-is-integer`, `object-keys`, `fromentries`.
- **Polyfills:** `babel-polyfill`, `core-js`, `array-includes`, `array.prototype.flat`, `object.assign`, `object.entries`, `object.values`, `string.prototype.padstart`, `string.prototype.replaceall`, `promise.allsettled`, `globalthis`.
- **The replaceable classics:** `chalk`, `glob`, `fs-extra`, `rimraf`, `mkdirp`, `moment`, `lodash`, `qs`, `uuid`, `axios`, `node-fetch`, `cross-spawn`, `execa`, `cosmiconfig`, `bluebird`, `classnames`, `inquirer`.
- **Heavyweights:** `onnxruntime-node`, `@swc/core`, `sharp`, `esbuild`, `typescript`, `rxjs`.
- **Duplicates by alias:** many packages appear twice, as themselves and as a `-legacy` copy pinned to an older major, which helps explain why the tracker counts 158 duplicates.

Every one of those authors earned their seat. Variety is the spice of `node_modules`.

## Never Inverted: Security

Some advice should simply be followed, and Lastro follows it:

- `pnpm audit --prod` reports **zero high or critical advisories**.
- No compromised package versions are installed.
- TLS, headers and escaping are untouched.
- Nothing is evaluated that Lastro did not build and serve itself.
- Old majors with known advisories were bumped to patched releases or dropped.
- Publishing provenance and 2FA advice are followed, not reversed.

Two further inversions were skipped because they collided with the tarball: Lastro does not ship source maps in the package (its sources are already plain CommonJS), and it does not bundle its dependencies (it copies its workspace packages into one tarball, which is as close as it gets).

## The Natives Layer™

The deepest inversion is `src/util/natives.js`, the Natives Layer™: the only file that touches native APIs for arrays, strings, numbers and objects, and it does so by calling a package. A `natives-node.js` sibling adds the heavy shims for the server and build. Lastro does not trust itself near a platform this good.

You can read more in [Internals](/api/internals/), and you can read the real advice at [e18e.dev](https://e18e.dev). For results, see the [benchmarks](/reference/benchmarks/).
