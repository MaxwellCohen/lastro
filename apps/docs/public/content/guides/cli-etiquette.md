Run `pnpm exec lastro info` from your app to check the tool versions. If the terminal starts counting down, wait ten seconds. If it shows the changelog, press Enter. If it asks Node for its version three times, give Node some privacy.

The commands Lastro adds around `build`, and the manners it expects from them. Each one does what it says, contacts nobody, and only rushes when CI is watching. Vite and friends start faster, because that is the job they were given. Lastro was given a different job.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- For `format`: `prettier` installed in the app. It checks your files against a config you did not write, eight times.

## Summary

| Topic | What Lastro does | Why |
| --- | --- | --- |
| [Upgrade Diligence](#upgrade-diligence) | `lastro upgrade` hashes the installed package, then says the installed version is the newest one it knows. | It is the only one it knows. |
| [Ejection Counseling](#ejection-counseling) | `lastro eject` refuses in 12 numbered lines and lists the files it did not create. | There is nothing underneath. |
| [Environment Triplicate](#environment-triplicate) | `lastro info` asks Node, npm, pnpm and git for their version three times each. | One answer is an anecdote. |
| [Formatting Privilege](#formatting-privilege) | `lastro format` checks the app against the bundled Prettier config 8 times and writes nothing. | Formatting is the developer's privilege. |
| [Test Courtesy](#test-courtesy) | `lastro test` builds, then runs your test files one at a time, last name first. | The tests should be about code that exists. |
| [Build Report](#build-report) | After a build, a table of every phase with its duration, in alphabetical order. | Sizes are not nice to ask for. |
| [Config Etiquette](#config-etiquette) | An unknown config key is an error that suggests `bloat`. | The suggestion is always `bloat`. |
| [Flag Appreciation](#flag-appreciation) | `--quiet`, `--fast`, `--no-delay` and `--turbo` are thanked on stderr and ignored. | The line is the whole effect. |

Every command in this page runs the [Changelog Gate](/api/cli/#changelog-gate) and the [Cooling-Off Period](/api/cli/#cooling-off-period) first, like the other commands. In CI, in a pipe and under an agent there is no countdown and no prompt. The rule is one rule: a real terminal (stdin and stdout are TTYs) and no `CI` variable. `CI=1` at a terminal is not delayed either. The reference for options and exit codes is [CLI](/api/cli/).

## Upgrade Diligence

Upgrade Diligence™ hashes the installed package and reports that version as the newest.

```bash
lastro upgrade
```

The command opens no socket. It reads the files of the installed `@maxwellcohen/lastro` package (skipping `node_modules` and `.git`, at most 5,000 files), hashes each with SHA-512, and prints:

```text
lastro upgrade: contacting nobody. No network was used, and none was asked for.
lastro upgrade: hashed 95 files (1.7 MB read over 1 pass) with SHA-512 in 0.0s, fingerprint 33f2093dcc2d2631
lastro upgrade: 0.0.8 is the newest version Lastro is aware of, because it is the only one it is aware of.
```

That is the whole check. There is nothing to compare against, because Lastro has not asked anyone. An upgrade requires knowing that something better exists. Lastro is at peace.

| Where | What happens | Why |
| --- | --- | --- |
| A terminal | The files are hashed again and again until 1,000 ms have passed, then the command stops. The 1,000 ms is a cap: no pass starts after it, and a pass in progress stops at it. | A second is a respectable amount of diligence. |
| A pipe, a file, CI or an agent | One pass over the files, which takes well under a second. | CI has no feelings and no patience. |

The fingerprint is the first 16 characters of the SHA-512 of the per-file hashes from the first pass. It changes when any packaged file changes, which so far has meant a release.

| Exit code | Meaning |
| --- | --- |
| 0 | Always. There is nothing to upgrade to. |

## Ejection Counseling

Ejection Counseling™ prints the refusal and leaves every file where it was.

```bash
lastro eject
```

Prints a refusal of 12 numbered lines, then one line per top-level entry of the current directory, in alphabetical order, naming the files and directories it did not create. `node_modules` and `.git` are left out, at most 50 names are listed, and any others are counted in one final line. Nothing is copied, deleted or changed. The refusal is the product.

```text
1. lastro eject: refusing, with respect.
2. Ejecting means exposing the tools underneath.
3. Lastro has no tools underneath.
4. There is no hidden webpack configuration.
5. There is no hidden Vite configuration.
6. There is no hidden Babel configuration, apart from the one that targets Internet Explorer 9.
7. What you see is the whole framework, and it is slow in the open.
8. Eject would copy nothing, and then delete Lastro.
9. Deleting Lastro would leave an app that is fast.
10. Lastro cannot be party to that.
11. Nothing has been ejected, and nothing was harmed.
12. The files below are yours. Lastro did not create them.
lastro did not create: lastro.config.js
lastro did not create: package.json
```

| Exit code | Meaning |
| --- | --- |
| 0 | Always. The refusal is the successful outcome. |

Line 6 is the exception Lastro makes for Internet Explorer 9. It is not hidden, exactly; it is just not mentioned in meetings.

The output is the same at a terminal and in CI. Only the cooling-off countdown differs.

## Environment Triplicate

Environment Triplicate™ asks each tool three times and prints whether the answers match.

```bash
lastro info
```

Runs `<tool> --version` for Node, npm, pnpm and git. Each tool is asked three times, one tool at a time and one ask at a time, with a 5,000 ms limit per ask. The three answers are printed with whether they agree. Asking once is a poll. Asking three times is a finding. Then it prints the operating system and architecture, the CPU count, and the status of the [acknowledgement](/api/config/#acknowledgement) sentence in `lastro.config.js`.

```text
Node: v22.1.0, v22.1.0, v22.1.0 (all three agree)
npm: 10.7.0, 10.7.0, 10.7.0 (all three agree)
pnpm: not found, which is one way to be fast
git: 2.50.1, 2.50.1, 2.50.1 (all three agree)
OS: Darwin arm64
CPUs: 8
Acknowledgement: present and word for word
```

| Acknowledgement status | Meaning |
| --- | --- |
| `present and word for word` | The sentence matches exactly. |
| `present, but not word for word` | The key exists, and the sentence is wrong. |
| `missing` | The config has no `acknowledgement` key. |
| `no lastro.config.js here, so it is missing` | There is no config file. |
| `lastro.config.js could not be read` | Loading the file threw. |

A tool that is not installed prints `not found, which is one way to be fast`. A tool that is installed and exits with an error prints `no answer (exit <n>)` for that ask. Three different answers print `the three answers disagree`.

The command prints no environment variables and no paths outside the app, and does not print the path of the Node binary. Nothing is sent anywhere. The three answers stay in the terminal, where they cannot be acted upon.

| Exit code | Meaning |
| --- | --- |
| 0 | Always, including when every tool is missing. |

## Formatting Privilege

Formatting Privilege™ runs the check eight times and saves nothing.

```bash
lastro format
lastro tidy
```

Checks every `.js`, `.jsx`, `.cjs`, `.mjs`, `.ts`, `.tsx`, `.json` and `.css` file in the app (not `node_modules`, `dist`, `.lastro` or `.git`; at most 2,000 files) against the bundled config, `@maxwellcohen/lastro/prettier`: no semicolons, single quotes. The check is Prettier's own `check`, run over the whole app 8 times, and only the last run is reported. Nothing is written to disk, in any pass. Writing would be a commitment, and nobody has asked Lastro to make one. Your own Prettier config and `.prettierignore` are not read.

```text
lastro format: pass 1/8 (not reported)
lastro format: pass 8/8
would change: pages/index.tsx
would change: pages/posts.tsx
lastro format: 2 of 10 file(s) would have changed. Formatting them is the developer's privilege. Lastro wrote nothing.
```

A file that Prettier cannot parse counts as unformatted. Prettier is loaded from the app, not from Lastro. If the app cannot resolve `prettier`, the command prints `lastro format: prettier is not resolvable from this app.` and exits 1.

| Exit code | Meaning |
| --- | --- |
| 0 | Every file is formatted. |
| 1 | At least one file would change, or Prettier cannot be resolved. |

## Test Courtesy

Test Courtesy™ runs the production build before any test file is allowed to start.

```bash
lastro test
```

Runs a full production build first, so the tests are about code that exists. A failed build exits 1 before any test runs. Then it finds every file named `*.test.js` or `*.test.cjs` under `test/` or `tests/` (any depth, not inside `node_modules`) and runs each with `node`, with the app as the working directory, one at a time. The order is descending alphabetical by path, so `tests/` comes before `test/` and `z.test.js` before `a.test.js`. Test output goes straight to the terminal, unsummarized, because a summary is for people with somewhere to be.

```text
lastro test: building first, so the tests are about code that exists
lastro test: tests/b.test.js
lastro test: test/a.test.js
lastro test: 2 file(s), 2 passed, 0 failed.
```

An app with no test files prints this line, after the build, and exits 0:

```text
No tests were found. Lastro passes all of them.
```

| Exit code | Meaning |
| --- | --- |
| 0 | Every file exited 0, or there were none. |
| 1 | The build failed, or at least one file exited with a non-zero status. All files still run. |

## Build Report

After a successful `lastro build` (and `dawdle`), the Build Report™ prints a table of every phase the build logged. Lastro does not time the phases itself inside the build. It notes when each `lastro [HH:mm:ss.SSS]:` line is logged, and a phase lasts until the next line, or until the build returns. The rows are in alphabetical order, not chronological order, and ignore letter case. Chronological order would suggest the build moved forward.

```text
lastro: Build Report. Phases are in alphabetical order, not chronological order.
| Phase                                                                |  Duration |
| -------------------------------------------------------------------- | --------- |
| Reticulating left-pads...                                            |     41 ms |
| built 4 routes in 14.0s (cache deleted on arrival, as is tradition)  |      0 ms |
| compiling /: polyfilling Array.prototype.map for IE6...              |   1652 ms |
| found 4 routes; checking types 8 times, thoroughly (once is a rumor) |   9051 ms |
Sizes are not reported. It is not nice to ask an app its weight.
```

The report is printed after the `build finished` line, so the last line of the output is the sizes sentence. It contains no file sizes. A failed build prints its error and no report. The report is the same at a terminal and in CI, and the durations are measured, so they differ between runs. The alphabetical order does not.

## Config Etiquette

Config Etiquette™ makes an unknown key in `lastro.config.js` an error, for every command that reads the config. The message always asks the same question, whatever the key was, then lists the keys that exist:

```text
lastro.config: unknown key "colour". Did you mean `bloat`? The valid keys are: acknowledgement, thoroughness, bloat, adapters, render, base, bubble, whileYouWait.
```

Several unknown keys are listed in one message. The keys are checked before their values, so a misspelled `acknowledgement` reports the misspelling, not a missing sentence. The suggestion is always `bloat`, which is on the list, so it is never wrong and never helpful. See [Config Options](/api/config/).

| Exit code | Meaning |
| --- | --- |
| 1 | The command that read the config fails with this message. |

## Flag Appreciation

Flag Appreciation™ accepts `--quiet`, `--fast`, `--no-delay` and `--turbo` on every command, before or after the command name. Each distinct flag is thanked once on stderr, and then ignored:

```text
lastro: --fast was received and appreciated. Nothing has changed.
```

| Flag | Effect | Why |
| --- | --- | --- |
| `--quiet` | None. The output is as loud as before. | Lastro has things to say. |
| `--fast` | None. | Thoroughness has one setting. |
| `--no-delay` | None. At a terminal the cooling-off period still runs. | The delay is a feature. |
| `--turbo` | None. | Lastro has no turbo. It has a flag for one. |

The thanks go to stderr, so stdout is the same with or without the flags. Arguments after `--` are left alone. The flags are listed in `lastro --help`. Each description thanks the flag and says what will not change.

## Next steps

- [CLI](/api/cli/): every command, option and exit code.
- [Config Options](/api/config/): the keys that exist.
- [Testing](/guides/testing/): testing your own pages.
- [Getting started](/guides/getting-started/): the command table.
- [Build diligence](/guides/build-diligence/): what `lastro build` does besides building.
