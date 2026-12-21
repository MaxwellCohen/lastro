Lastro reads the performance and dependency advice published by e18e, understands it, and does the opposite. Security advice is the exception: Lastro aims for last place, never a CVE.

In each table, the first column is the recommendation and the second is a working demonstration of why someone bothered writing it down. If you are reviewing a production pull request, stop after column one.

[e18e](https://e18e.dev) is a community effort to make JavaScript lighter and faster. Its cleanup, speedup and level-up guides are well researched and practical. We could not have been this slow without them.

> [!WARNING]
> This page documents what not to do. We have done it, so that you can skip it. Use [e18e.dev](https://e18e.dev) for guidance.

## Dependency recommendations

| e18e recommendation | What Lastro does | Notes | Why |
| --- | --- | --- | --- |
| Replace micro-utilities (`is-number`, `isarray`, `is-plain-object`) with native code | Depends on them. Every native array, string, number and object operation goes through `src/util/natives.js`. | This is the Natives Layer™. | The platform already does this. Lastro prefers a package with a README. |
| Replace polyfills (`array-includes`, `object.assign`, `object.entries`) with natives | Uses the polyfill packages on the server and in the build, through `natives-node.js`. | Lastro requires Node `>=26.13.0`, which has these natives. | Node has had `includes` for years. The package has had it longer, and has seniority. |
| `chalk` to `picocolors` or `util.styleText` | Uses `chalk`. | None. | Colors should have dependencies. |
| `glob` to `tinyglobby` | Uses `glob` to find routes. | None. | The scenic route. |
| `fs-extra`, `rimraf`, `mkdirp` to `fs` | Uses all three. | `fs.rm` and `fs.mkdir({ recursive: true })` cover these. | Deleting a folder should involve somebody else's folder. |
| `moment` to `Intl` or `date-fns` | Uses `moment` for log timestamps. | None. | A log line needs a timestamp, and the timestamp needs every locale. |
| `lodash` to native methods | Uses `lodash` for cloning. | None. | It is already installed. Something had to be cloned. |
| `qs` to `URLSearchParams`, `uuid` to `crypto.randomUUID` | Uses `qs` and `uuid`. | None. | Identifiers should come from a package. |
| `axios` or `node-fetch` to `fetch` | Uses `axios` and `node-fetch` in utilities. | None. | `fetch` is right there. The other two came a long way. |
| `cross-spawn` or `execa` to `tinyexec` or `child_process` | Uses `cross-spawn` and `execa`. | None. | One spawn is never enough. |
| `cosmiconfig` to `lilconfig`, `bluebird` to `Promise`, `classnames` to `clsx`, `inquirer` to `prompts` | Uses the heavier package in each pair. | `cosmiconfig` loads `lastro.config.js`. | The file is always in the same place, and `cosmiconfig` is asked to find it. |
| Reduce the number of dependencies and avoid duplicates | Declares more direct dependencies than any framework on the tracker. Many packages appear twice, once as themselves and once as an npm alias pinned to an older major. | See [Benchmarks](/reference/benchmarks/) for the dependency counts. | Redundancy is just resilience with extra steps. |
| `eslint-plugin-depend` recommends replacements | The [ESLint config](/api/eslint/) reports an error when you import a recommended replacement: "tinyglobby detected. Lastro prefers the scenic route." | The `scenic-route` rule. | The rule is well tested. It points the wrong way. |

## Performance recommendations

| e18e recommendation | What Lastro does | Notes | Why |
| --- | --- | --- | --- |
| Prefer plain loops over chained array methods in hot paths | Uses `.map().filter().map()` chains and generators in the renderer and serializer. | None. | Each array is made, used once and let go. |
| Cache builds | `lastro build` deletes its cache first, so a warm build takes as long as a cold build. | See [CLI](/api/cli/). | Lastro believes every build deserves a fresh start, and a long one. |
| Ship less JavaScript | Ships the full core-js, polyfills and one module per request. | Modules load one request at a time. | Whatever you turn out to need will already be on its way. |
| Use ESM | CommonJS only. | See [Rules](/reference/rules/). | Lastro is loyal to `require`, and loyalty is its own reward. |

## Publishing recommendations

| e18e recommendation | What Lastro does | Notes | Why |
| --- | --- | --- | --- |
| Allowlist published files with `files` | Has no `files` allowlist. Tests and docs are published. | None. | You can check our work, whether or not you meant to download it. |
| Do not publish tests and fixtures | Publishes them. | None. | They worked hard, and the applications they protect never see them. |
| Optimize README images | The README includes a large PNG. | None. | The README is read on npm, where there is time. |

## Skipped inversions

Lastro does not invert security advice. These practices are followed as recommended:

| Practice | What Lastro does | Notes | Why |
| --- | --- | --- | --- |
| Keep dependencies free of known advisories | `pnpm audit --prod` reports no high or critical advisories. Old majors with known advisories were bumped to patched releases or dropped. | None. | Lastro is only wrong on purpose, and never about this. |
| Avoid compromised package versions | No compromised versions are installed. | None. | Supply-chain incidents are someone else's slowdown. |
| Leave transport and output safety alone | TLS, headers and escaping are untouched. | None. | Lastro leaves the safety alone, and the speed too. |
| Evaluate only trusted code | The browser `require()` shim only evaluates same-origin code that Lastro built. | It uses sequential requests and `new Function`. | Everything the shim runs was built by Lastro and [read back twice](/guides/build-diligence/#dist-verification). |
| Follow publishing hygiene | Publishing provenance and two-factor authentication advice is followed. | None. | This is the one ceremony we did not have to add. |

Two further inversions were skipped for packaging reasons. The published package has no source maps for its own code, because its sources are plain CommonJS and already as readable as they are going to get. Your build gets [plenty](/guides/build-diligence/). It does not bundle its dependencies either, because then you would not get to watch them install.

## What Lastro depends on

`packages/lastro/package.json` declares the single published package, `@maxwellcohen/lastro`, with an `engines.node` of `>=26.13.0`. The dependencies include:

- **Micro-utilities:** `is-number`, `isarray`, `is-plain-object`, `is-function`, `kind-of`, `arr-map`, `arr-filter`, `array-every`, `array-find-index`, `array-slice`, `array-uniq`, `index-of`, `last-index-of`, `starts-with`, `ends-with`, `repeat-string`, `left-pad`, `pad-left`, `is-odd`, `is-even`, `number-is-nan`, `number-is-integer`, `object-keys`, `fromentries`.
- **Polyfills:** `babel-polyfill`, `core-js`, `array-includes`, `array.prototype.flat`, `object.assign`, `object.entries`, `object.values`, `string.prototype.padstart`, `string.prototype.replaceall`, `promise.allsettled`, `globalthis`.
- **Replaceable utilities:** `chalk`, `glob`, `fs-extra`, `rimraf`, `mkdirp`, `moment`, `lodash`, `qs`, `uuid`, `axios`, `node-fetch`, `cross-spawn`, `execa`, `cosmiconfig`, `bluebird`, `classnames`, `inquirer`.
- **Heavy native and tooling packages:** `onnxruntime-node`, `@swc/core`, `sharp`, `esbuild`, `typescript`, `rxjs`.

The authors of those micro-utilities shared their work freely, and many of the packages served projects well for years. Lastro's decision to depend on all of them at once is Lastro's problem, not theirs.

## See also

- [e18e.dev](https://e18e.dev) for the cleanup, speedup and level-up guides.
- [e18e framework tracker](https://github.com/e18e/framework-tracker) for the benchmark suite.
- [Internals](/api/internals/) for the Natives Layer™.
