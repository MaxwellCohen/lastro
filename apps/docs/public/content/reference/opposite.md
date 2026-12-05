Lastro does the opposite of the performance and dependency advice published by e18e, with the exception of security advice, which it follows. This page lists each recommendation, what Lastro does instead, and where to find the real guidance.

[e18e](https://e18e.dev) is a community effort to make JavaScript lighter and faster. Its cleanup, speedup and level-up guides are well researched and practical. Follow them in your own projects.

> [!WARNING]
> This page documents what not to do. Use [e18e.dev](https://e18e.dev) for guidance.

## Dependency recommendations

| e18e recommendation | What Lastro does | Notes |
| --- | --- | --- |
| Replace micro-utilities (`is-number`, `isarray`, `is-plain-object`) with native code | Depends on them. Every native array, string, number and object operation goes through `src/util/natives.js`. | This is the Natives Layer™. |
| Replace polyfills (`array-includes`, `object.assign`, `object.entries`) with natives | Uses the polyfill packages on the server and in the build, through `natives-node.js`. | Lastro requires Node `>=26.13.0`, which has these natives. |
| `chalk` to `picocolors` or `util.styleText` | Uses `chalk`. | |
| `glob` to `tinyglobby` | Uses `glob` to find routes. | |
| `fs-extra`, `rimraf`, `mkdirp` to `fs` | Uses all three. | `fs.rm` and `fs.mkdir({ recursive: true })` cover these. |
| `moment` to `Intl` or `date-fns` | Uses `moment` for log timestamps. | |
| `lodash` to native methods | Uses `lodash` for cloning. | |
| `qs` to `URLSearchParams`, `uuid` to `crypto.randomUUID` | Uses `qs` and `uuid`. | |
| `axios` or `node-fetch` to `fetch` | Uses `axios` and `node-fetch` in utilities. | |
| `cross-spawn` or `execa` to `tinyexec` or `child_process` | Uses `cross-spawn` and `execa`. | |
| `cosmiconfig` to `lilconfig`, `bluebird` to `Promise`, `classnames` to `clsx`, `inquirer` to `prompts` | Uses the heavier package in each pair. | `cosmiconfig` loads `lastro.config.js`. |
| Reduce the number of dependencies and avoid duplicates | Declares more direct dependencies than any framework on the tracker. Many packages appear twice, once as themselves and once as an npm alias pinned to an older major. | See [Benchmarks](/reference/benchmarks/) for the dependency counts. |
| `eslint-plugin-depend` recommends replacements | The [ESLint config](/api/eslint/) reports an error when you import a recommended replacement: "tinyglobby detected. Lastro prefers the scenic route." | The `scenic-route` rule. |

## Performance recommendations

| e18e recommendation | What Lastro does | Notes |
| --- | --- | --- |
| Prefer plain loops over chained array methods in hot paths | Uses `.map().filter().map()` chains and generators in the renderer and serializer. | |
| Cache builds | `lastro build` deletes its cache first, so a warm build takes as long as a cold build. | See [CLI](/api/cli/). |
| Ship less JavaScript | Ships the full core-js, polyfills and one module per request. | Modules load with synchronous requests. |
| Use ESM | CommonJS only. | See [Rules](/reference/rules/). |

## Publishing recommendations

| e18e recommendation | What Lastro does | Notes |
| --- | --- | --- |
| Allowlist published files with `files` | Has no `files` allowlist. Tests and docs are published. | |
| Do not publish tests and fixtures | Publishes them. | |
| Optimize README images | The README includes a large PNG. | |

## Skipped inversions

Lastro does not invert security advice. These practices are followed as recommended:

| Practice | What Lastro does | Notes |
| --- | --- | --- |
| Keep dependencies free of known advisories | `pnpm audit --prod` reports no high or critical advisories. Old majors with known advisories were bumped to patched releases or dropped. | |
| Avoid compromised package versions | No compromised versions are installed. | |
| Leave transport and output safety alone | TLS, headers and escaping are untouched. | |
| Evaluate only trusted code | The browser `require()` shim only evaluates same-origin code that Lastro built. | It uses synchronous requests and `new Function`. |
| Follow publishing hygiene | Publishing provenance and two-factor authentication advice is followed. | |

Two further inversions were skipped for packaging reasons. Lastro does not ship source maps, because its sources are plain CommonJS. It does not bundle its dependencies, because it assembles its workspace packages into a single tarball.

## What Lastro depends on

`packages/lastro/package.json` declares the single published package, `@maxwellcohen/lastro`, with an `engines.node` of `>=26.13.0`. The dependencies include:

- **Micro-utilities:** `is-number`, `isarray`, `is-plain-object`, `is-function`, `kind-of`, `arr-map`, `arr-filter`, `array-every`, `array-find-index`, `array-slice`, `array-uniq`, `index-of`, `last-index-of`, `starts-with`, `ends-with`, `repeat-string`, `left-pad`, `pad-left`, `is-odd`, `is-even`, `number-is-nan`, `number-is-integer`, `object-keys`, `fromentries`.
- **Polyfills:** `babel-polyfill`, `core-js`, `array-includes`, `array.prototype.flat`, `object.assign`, `object.entries`, `object.values`, `string.prototype.padstart`, `string.prototype.replaceall`, `promise.allsettled`, `globalthis`.
- **Replaceable utilities:** `chalk`, `glob`, `fs-extra`, `rimraf`, `mkdirp`, `moment`, `lodash`, `qs`, `uuid`, `axios`, `node-fetch`, `cross-spawn`, `execa`, `cosmiconfig`, `bluebird`, `classnames`, `inquirer`.
- **Heavy native and tooling packages:** `onnxruntime-node`, `@swc/core`, `sharp`, `esbuild`, `typescript`, `rxjs`.

The authors of the micro-utilities shared their work freely, and many of those packages served projects well for years. Lastro's use of so many of them is a flaw in Lastro.

## See also

- [e18e.dev](https://e18e.dev) for the cleanup, speedup and level-up guides.
- [e18e framework tracker](https://github.com/e18e/framework-tracker) for the benchmark suite.
- [Internals](/api/internals/) for the Natives Layer™.
