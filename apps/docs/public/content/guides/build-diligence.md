A build is done when your app has been compiled, minified and written to disk. `lastro build` does all of that, and then seven more things to a build that was already correct.

They are Triple Compilation™, Minifier Rounds™, Dist Verification™, Licence Reading™, Selector Formality™, Source Map Abundance™ and Build Meditation™. None of them changes how a page renders. All of them appear in the [Build Report](/guides/cli-etiquette/#build-report).

To see them, run `pnpm build` in the starter and follow one route through the log. It is compiled three times, and the third pass reverses the module order to see if anyone changes their story.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- For [Selector Formality](#selector-formality): a browser that has `:is()`. Chrome 88, Firefox 78 and Safari 14 or newer.

## Summary

| Feature | What it does | Why |
| --- | --- | --- |
| [Triple Compilation](#triple-compilation) | Every route is compiled a third time with the module order reversed. The three results must agree. | Two witnesses could have spoken beforehand. |
| [Minifier Rounds](#minifier-rounds) | Every module is minified 3 times, each round fed the last. Round 3 ships if round 2 and round 3 are equal. | The first minification was not final. It was a draft. |
| [Dist Verification](#dist-verification) | Every file in `dist` is read back twice and hashed with SHA-512. | Writing a file proves nothing about reading it. |
| [Licence Reading](#licence-reading) | Reads every `LICENSE` and `LICENCE` file in reach of `node_modules`, and agrees to them. | Nobody has read them. Lastro volunteers. |
| [Selector Formality](#selector-formality) | Wraps each safe selector in `:is()`, written twice. | A selector should be introduced before it matches. |
| [Source Map Abundance](#source-map-abundance) | Writes an external `.map` file next to every module. The module never mentions it. | The inline map had nobody to talk to. |
| [Build Meditation](#build-meditation) | At a terminal, a proverb and a 1 second pause between phases, at most 5 times. | A build should be allowed to finish a thought. |

Together they add about 3 seconds to a build of the docs site and about 1 second to the starter. We had hoped for more. Minified output is reused for identical input within one build; see [Triple Compilation](#triple-compilation).

Every feature logs a line, so each has its own row in the Build Report:

```text
lastro [11:20:08.916]: Triple Compilation: 4 routes compiled three times and agreed. Minifier Rounds: 342 of 342 modules reached a fixed point after three rounds
lastro [11:20:08.932]: Selector Formality: 5 selectors wrapped in :is(), 0 left as they were (pseudo-elements, nesting, vendor pseudo-classes)
lastro [11:20:08.953]: Licence Reading: read 29 licences from 29 packages in node_modules (at most 2000 packages, 64 KiB each). Lastro agrees to all of them. Nothing was written to dist
lastro [11:20:09.061]: Dist Verification: 827 files read back twice, SHA-512 agreed both times. Sizes are not reported: it is not nice to ask an app its weight
```

## Triple Compilation

Two compiles that agree could both be wrong. Three that agree could too, but it would take longer to find out.

Each route's client graph is compiled twice and the two results are compared. Then it is compiled a third time, with every module's dependencies visited last to first, so every module id, every file number and the whole order of the graph change. The three results must agree once the order is normalised.

| Item | Detail |
| --- | --- |
| What | A third compile of every route, logged as `compiling <route> a third time, in reverse`. The outputs are compared by source file: sorted by path, with each dependency named by its file instead of its id. Code, source maps and dependency lists must be equal. |
| Cap | 3 compiles per route. The third one adds about 1 second to the docs build. |
| Failure | A difference fails the build with `Triple Compilation failed for <route>`, the count of modules that differ and the first 3 file names. The exit code is 1. |
| CI or terminal | Identical. |
| Static export or server build | Identical. Every route is compiled in both. |
| Reuse | Babel runs in all three compiles. Terser runs once per distinct input per build: a module that is identical in the second compile, in the third compile or in another route reuses the first result. That is why the third compile costs 1 second and not 3. We are looking into it. |
| Why | A build that is reproducible in one direction has only been shown to be reproducible in one direction. |

## Minifier Rounds

A minified file is smaller. Lastro also wants to know whether it is finished.

Terser already runs with 4 compress passes. Lastro runs all of that 3 times per module: the output of round 1 is the input of round 2, and the output of round 2 is the input of round 3. Rounds 2 and 3 are then compared, with the source map comment removed.

| Item | Detail |
| --- | --- |
| What | 3 minifier rounds per module, each with the same options. If round 2 equals round 3, the module has reached a fixed point and round 3 ships. |
| Cap | 3 rounds per module. No fourth round exists, however interesting the result. |
| Not a fixed point | The module ships round 1, unchanged from before this feature. The build logs one line per route, `Minifier Rounds: <n> of <total> modules in <route> did not settle by round 3 and ship round 1. They have been spoken to.` The build never fails for it. |
| CI or terminal | Identical. |
| Static export or server build | Identical. |
| Why | The first minification was not final. It was a draft. |

On the docs site and on the starter, every module reaches a fixed point. The third round has never found anything. It has never been discouraged.

## Dist Verification

The build has just written your files. Dist Verification asks the disk whether it was listening.

After the last file is written, every file under `dist` is read back, and read back again. Each read is hashed with SHA-512 and compared with the hash of the bytes the build wrote.

| Item | Detail |
| --- | --- |
| What | Every file under `dist`, read twice. The build keeps a hash of every file it writes, taken from the bytes before they reach the disk. Files the build copies instead of writes (fonts, vendor scripts, `public/`) have no such hash, so their two reads are compared with each other. |
| Cap | None on the file count. Every file is read exactly twice, so the cost is 2 reads and 2 SHA-512 hashes per file. |
| Failure | A file that does not read back as written fails the build with `Dist Verification failed`, the number of files and the first 3 paths. The exit code is 1. |
| Logged | The file count only. No sizes: it is not nice to ask an app its weight. |
| CI or terminal | Identical. |
| Static export or server build | Identical. A static export verifies `dist`. A server build verifies `dist` including `dist/server`. |
| Why | Writing a file proves nothing about reading it. |

## Licence Reading

You are bound by the licence of every package you install. Someone has now opened them.

Lastro reads the licences of the packages the app can resolve, and agrees to them. This has no legal effect. Lastro is a build tool.

| Item | Detail |
| --- | --- |
| What | Every file named `LICENSE` or `LICENCE` in each package directory (one level deep, so `docs/LICENSE` is not read) in every `node_modules` directory from the app root up to the filesystem root. Names are matched without regard to case and may have an extension or a suffix, such as `LICENSE.md` or `LICENSE-MIT`. Scoped packages count as one package each. Directories that start with a dot, such as `.pnpm`, are skipped. A package reached twice by a symbolic link is counted once. |
| Cap | At most 2,000 packages. At most 64 KiB of each file is read. |
| Logged | How many licences were read, from how many packages, and that Lastro agrees to all of them. |
| Written | Nothing. Not to `dist`, not to the cache, not to the console. The text is read and dropped. |
| CI or terminal | Identical. |
| Static export or server build | Identical. |
| Why | It would be rude to install 29 packages and not read what they wrote. |

## Selector Formality

Selector Formality makes your CSS larger without making it do anything else. Every selector that can be wrapped is wrapped in `:is()`, and written twice inside it, so `a.b > c` becomes `:is(a.b > c, a.b > c)`.

```text
.m,.n:not(.o){margin:0}
:is(.m,.m),:is(.n:not(.o),.n:not(.o)){margin:0}
```

| Item | Detail |
| --- | --- |
| What | Every selector in every style rule of `shared/base.css` and `shared/styles.css`, including rules inside `@media`. Each selector in a list is wrapped alone. |
| Specificity | Unchanged. `:is()` takes the specificity of its most specific argument, and both arguments are the same selector. |
| Why twice | The CSS tool prints `:is(x)` as `x` when `x` is a single simple selector, so a single argument would add nothing. Two copies stay. |
| Not wrapped | A selector with a pseudo-element, in any form: `::before`, `::after`, `::selection`, `::-webkit-scrollbar`, `:before`. A selector with `&` nesting. Every rule that has nested rules inside it. A selector with `:host`, `:host-context`, `::slotted` or a vendor pseudo-class such as `:-moz-focusring`. A selector that is already a single `:is()`. |
| Never selectors | `@keyframes` steps and `@font-face` are not style rules and are not touched. |
| Cost | Bytes. The docs stylesheet grows from 10,114 to 12,800 bytes. |
| Older browsers | A browser without `:is()` drops the rules it cannot parse. The page stays readable and unstyled. |
| CI or terminal | Identical. |
| Static export or server build | Identical. The starter has no route CSS of its own, so only `base.css` is wrapped there. |
| Why | A selector should be introduced before it matches. |

The log line says how many selectors were wrapped and how many were left alone. `base.css` is re-printed by the CSS tool, so its whitespace changes.

We checked this more carefully than it deserved. The docs site (3 pages) and the starter (2 pages) were built with and without Selector Formality and loaded in a 1280 by 900 pixel Chrome window. After each page had finished loading, we compared the bounding box, colour, background, font size, `display` and `will-change` of the first four elements of each of 25 tag names: 176 elements on the docs site and 41 on the starter.

There were no differences. The Second Thoughts Bubble™ was excluded, because it asks a different question every time.

## Source Map Abundance

If one source map is good, a second copy that nothing refers to is also a source map. Every module already carries its map inline. The build also writes the same map as a separate file, next to the module.

| Item | Detail |
| --- | --- |
| What | `m/00-index.js` is written with `m/00-index.js.map` beside it. The `.map` file holds the map found in the module's inline `sourceMappingURL` comment. The module does not mention it. Its only reference is the inline one, so a browser never asks for the file. |
| Cap | One `.map` file per module. The docs site writes 358. |
| Logged | `Source Map Abundance: <n> external .map files written next to their modules, which do not mention them. The inline maps remain`. |
| Served | By `lastro start`, like any other file under `/_lastro/`, as `application/octet-stream`. In a static export it is a file in `dist/_lastro/r/<route>/m/`. |
| CI or terminal | Identical. |
| Static export or server build | Identical. The maps are part of what [Dist Verification](#dist-verification) reads back. |
| Why | The inline map had nobody to talk to. |

## Build Meditation

```bash
lastro build
```

| Item | Detail |
| --- | --- |
| What | A proverb, then a 1 second pause. The proverb is one of 20, in order, starting at a position that changes from build to build, so two builds in a row do not offer the same advice. Each is logged as `<proverb> (pausing 1 s)`. |
| When | After the type checks, after the server graph, after the routes are compiled, after the stylesheets, and after Dist Verification. |
| Cap | At most 5 pauses of 1 second each: 5 seconds, in total, at most. |
| CI or terminal | Terminal only: stdin and stdout are terminals and `CI` is unset. This is the rule every slow CLI feature uses. In CI, in a pipe and under an agent there are no proverbs and no pauses. |
| Static export or server build | Identical. |
| Build Report | Each proverb line is a phase, so it is reported with a duration of about 1,000 ms. |
| Why | A build should be allowed to finish a thought. |

Between phases, the build stops for one second and considers a proverb. The pause cannot be skipped. Ctrl-C ends the build, as it always did, and the proverb with it.

## Next steps

- [CLI](/api/cli/): every command, option and exit code.
- [CLI etiquette](/guides/cli-etiquette/): the Build Report.
- [Performance](/guides/performance/): every feature, in one table.
- [Deploying](/guides/deploying/): what to do with a `dist` that has been verified twice.
