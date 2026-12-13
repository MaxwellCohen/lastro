Run `pnpm exec lastro lint` to check names and comments, then `pnpm exec lastro format` to see which files need formatting. Edit them yourself or run Prettier with `--write`. Lastro reads the manuscript eight times and still refuses to hold the pen.

Four lint rules, three test helpers, two additions to the Second Thoughts Bubble™, and two honest pages about Prettier and `tsconfig.json`. ESLint and Prettier already do this job elsewhere. Lastro brought opinions and a stopwatch.

None of this changes the output of `lastro build`. The rules run in `lastro lint` and in your ESLint. The helpers run in your tests. The bubble additions run in the browser after mount. All of them cost a little time and none of them buys any back.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- For the rules, an `eslint.config.js` that spreads `@maxwellcohen/lastro/eslint`, or `lastro lint`. See [ESLint config](/api/eslint/).

## Summary

| Feature | What | Why |
| --- | --- | --- |
| [Speed Suspicion™](#speed-suspicion) | `lastro/no-fast-names`: names that suggest speed are errors. | A name is a promise. |
| [Apology Requirement™](#apology-requirement) | `lastro/apologise-for-todo`: a `TODO`, `FIXME` or `HACK` comment must say sorry. | Unfinished work is a debt, and debts come with manners. |
| [Enthusiasm Rationing™](#enthusiasm-rationing) | `lastro/one-exclamation`: one `!` per file, in strings, templates and JSX text. | Excitement should be spent carefully. |
| [Self-Explanation™](#self-explanation) | `lastro/explain-yourself`: an exported function needs a comment of 5 words. A warning. | Nothing here is obvious, and the code is no exception. |
| [Patience Training™](#patience-training) | `waitPatiently`, `expectEventually` and `renderTwice` in test-utils. | A test that passes once has not proven anything. |
| [Regret Meter™](#regret-meter) | The bubble panel counts the minutes you have spent with Lastro. | You should know. |
| [Bubble Anniversary™](#bubble-anniversary) | Every 5 minutes the bubble congratulates your persistence, up to 12 times. | Staying is an achievement, and the bubble does not understand it. |
| [Prettier Sincerity™](#prettier-sincerity) | `explain()` returns one sentence per option of the shared Prettier config. | The config is two lines. It deserves a longer explanation. |
| [Option Disclosure™](#option-disclosure) | Every `tsconfig.json` option has a row with a Why, and a test keeps it so. | Fifteen options is a number you can read. |

## Speed Suspicion™

`lastro/no-fast-names` is an `error`. It reports a name when one of its parts is `fast`, `quick`, `speed`, `turbo`, `rapid`, `instant` or a form of `optimize` or `optimise`, in any letter case. The message is `` `quickSort` suggests speed. Lastro does not. `` It is short, because a long message would read as urgent.

| Item | Behavior | Why |
| --- | --- | --- |
| Parts | A name is split at case changes, digits and punctuation. `quickSort`, `FAST_PATH`, `speed_up` and `Turbo2` are reported. | `fastify` is a different word, and so is `instantiate`. |
| Endings | `fast`, `faster`, `fastest`; `quick`, `quicker`, `quickest`, `quickly`; `speed`, `speedy`, `speeds`, `speeding`; `turbo`; `rapid`, `rapidly`; `instant`, `instantly`; `optimize`, `optimise`, with `-s`, `-d`, `-r`, `-rs`, `-ing`, `-ation` or `-ations`. | `quickly` is reported too, because an adverb is still in a hurry. |
| Checked | Variables and destructured bindings, functions and parameters, classes, `catch` parameters, aliased and default imports, object literal keys, class members, TypeScript interface, type and enum names, interface and type members, and the file name. | A file named `quickSort.js` is the same promise with an extension. |
| Not checked | Strings, template text, comments, JSX text, member access (`lib.quickSort()`), destructured keys (`{ fastGlob } = require('x')`), imported names that keep their name (`import { quickSort } from 'x'`) and the names of directories. | The rule is about what you say. Somebody else's names are somebody else's problem. |
| Report position | The identifier. A file name is reported at line 1. | Somebody has to be told. |
| Fix | None. | Choosing a slower name is a decision. |
| CI | No difference. The rule reads one tree and uses no I/O. | |

```js
// Reported: three names.
function quickSort(list) {
  const fastest = list[0]
  return { speedUp: fastest }
}
```

## Apology Requirement™

`lastro/apologise-for-todo` is an `error`. A line or block comment that contains the whole word `TODO`, `FIXME` or `HACK` in capitals must also contain `sorry`, in any letter case. The message is `` `TODO` without an apology. Lastro expects the word "sorry". ``

| Item | Behavior | Why |
| --- | --- | --- |
| Match | The words are matched in capitals and as whole words, so `todo` in prose and `TODOS` are not reported. | Lowercase is a conversation. Capitals are a promise. |
| Fix | `--fix` appends `, sorry` to the comment text, before trailing spaces. In a block comment it goes before the closing stars and slash. | Apologies should be easy. |
| Cap | One report per comment, however many of the words it holds. | One apology covers all of it. |
| CI | No difference. | |

```js
// TODO: rename this
// becomes, after --fix:
// TODO: rename this, sorry
```

## Enthusiasm Rationing™

`lastro/one-exclamation` is an `error`. A file may hold one `!` in all of its string literals, template literal text and JSX text together. Every `!` after the first is reported at the literal that holds it, with `Enthusiasm is rationed.`

| Item | Behavior | Why |
| --- | --- | --- |
| Counted | Each `!` character in a string, in the text of a template literal (not in its `${}` expressions) and in JSX text, including JSX attribute strings. `"Hi!!"` is two. | Doubling it does not help. |
| Not counted | `!==`, `!=` and `!x`; the TypeScript non-null `!`; comments; regular expressions. | Operators are not enthusiasm. |
| Cap | 1 per file. The first `!` is free. | One is enough. Two is a scene. |
| Fix | None. | Choosing which one to keep is editorial. |
| CI | No difference. | |

## Self-Explanation™

`lastro/explain-yourself` is a `warn`, not an `error`, so `lastro lint` still exits 0 and says `lint found no errors, N warning(s)`. An exported function needs a comment directly above it with at least 5 words. The message is `` Exported function `name` explains nothing. Put a comment of at least 5 words above it. ``

| Item | Behavior | Why |
| --- | --- | --- |
| Exported functions | `export function`, `export const f = () => {}`, `export default function`, `export default () => {}`, `export { f }` where `f` is a function declared in the file, `module.exports = function`, `module.exports.f = ...`, `exports.f = ...` and `module.exports = { f }`. | A function is exported in many ways, and Lastro read all of them. |
| Words | Text made of letters or digits, separated by white space, across all comments directly above the statement. The comment markers and the leading stars of a block comment are not words. | `// Too short.` is two words. |
| Placement | The comment must be directly above the export statement, or above the declaration for `export { f }`. A blank line is allowed. | The reader should not have to look for it. |
| Cap | 1 report per exported function. | |
| Fix | None. | The explanation is yours to give. |
| CI | A warning. It does not fail `lastro lint`. | Explaining is encouraged, and nothing depends on it. |

```js
// Draws the page header with its links.
export function header() {}
```

## Patience Training™

Three helpers for `@maxwellcohen/lastro/test-utils`. See [Test utils](/api/test-utils/) for the signatures.

| Helper | Behavior | Cap | Why |
| --- | --- | --- | --- |
| `waitPatiently(ms)` | Resolves after `Math.max(ms, 250)` milliseconds with the number of milliseconds it actually waited, and logs `[lastro:test-utils] waited <n> ms (asked for <ms> ms, minimum 250 ms)`. | Minimum 250 ms. No maximum. | Waiting for 0 ms is not waiting. |
| `expectEventually(fn, { tries })` | Calls `fn` (sync or async) up to `tries` times, 10 ms apart. It resolves once `fn` has passed 3 calls in a row. A failure resets the count. After the last try it rejects with the last error. | `tries` defaults to 100 and is capped at 100. At most about 1 second between the first and the last call. 3 consecutive passes, so at least 20 ms. | One pass is luck. Three is a trend. |
| `renderTwice(Page, props)` | Calls `renderRoute` twice, which renders twice each, so 4 renders. Throws `Nondeterministic render, twice` when the two HTML strings differ. Returns the second. | 4 renders per call. | Render twice, trust once. Render four times, trust twice. |

CI behavior: the helpers do not look at `CI` or at the terminal. `waitPatiently` is the only helper that is slow when everything passes: 250 ms, paid whether the test needed to wait or not. `expectEventually` rejects with the last error of `fn` when it never passes 3 times in a row, or with `Passed <n> times in a row after <tries> tries. 3 are required.` when `fn` never failed but `tries` is below 3.

```js
const { createElement } = require('@maxwellcohen/lastro/jact')
const { waitPatiently, expectEventually, renderTwice } = require('@maxwellcohen/lastro/test-utils')

async function main() {
  const html = renderTwice(() => createElement('h1', null, 'Hello'))
  await waitPatiently(10)
  await expectEventually(() => {
    if (!html.includes('Hello')) throw new Error('no greeting')
  })
}
main()
```

## Regret Meter™

The panel of the Second Thoughts Bubble™ has a line: `Time spent with Lastro: 4 minutes 12 seconds`. See [Devtools](/api/devtools/#startbubble).

| Item | Behavior | Why |
| --- | --- | --- |
| Source | A counter inside the page. It starts at 0 when the bubble mounts and adds 1 each second. | There is nothing else to count from. |
| Updates | Once a second, only while the panel is open. Opening the panel redraws the line at once. A closed panel is not redrawn. | Nobody is looking at a closed panel. |
| Hidden tab | Nothing is counted while `document.hidden` is true. | Lastro does not charge for time it cannot see. |
| Storage and network | None. A reload starts again at 0. The panel says so: `Regret Meter: counted in this tab from page load, while the tab is visible. Nothing is stored or sent.` | It counts from page load and does not remember. |
| Format | Minutes and seconds, always both, with the plural form: `0 minutes 1 second`, `4 minutes 12 seconds`. | Precision is the point. |
| Reduced motion | The line is text. Nothing moves. | |
| CI and static export | No difference. It runs after mount in every render mode. | |

## Bubble Anniversary™

Every 300 seconds counted by the [Regret Meter™](#regret-meter) on the same page, the next question of the bubble is an anniversary: one of 10 congratulations on persistence, such as `Five minutes. You are still here. Why are you using Lastro?`

| Item | Behavior | Why |
| --- | --- | --- |
| Timing | At 300, 600, 900 seconds and so on, counted while the tab is visible. A hidden tab pauses the count. | Time spent elsewhere is not time spent here. |
| Cap | 12 per page, so the last is at 3,600 counted seconds. | An hour is long enough to be congratulated. |
| Replacement | The anniversary replaces one phrasing, once. The phrasings after it continue as before, so it does not use up one of the 48. | A congratulation is not a question. |
| Open panel | An open panel keeps its question. The anniversary is asked at the next question, after an answer. | The bubble does not interrupt. |
| Snoozed | The anniversary is asked when "Ask me again in 30 seconds" ends. | |
| Focus, sound, motion | None. It calls no `focus()`, plays no sound and has no animation, with or without `prefers-reduced-motion`. | Nothing is taken from you. |
| Data | None. The phrasings do not mention recording, and nothing is recorded. An answer still records only the word `answered` in [telemetry](/api/telemetry/). | A congratulation is not a measurement. |

## Prettier Sincerity™

The shared Prettier config is unchanged: `{ "semi": false, "singleQuote": true }`. Changing it would reformat every file that uses it, so Lastro changed nothing and explained it instead. See [Prettier config](/api/prettier/#explain).

| Item | Behavior | Why |
| --- | --- | --- |
| `explain(options?)` | Returns an array with one sentence per option, in key order. Without an argument it describes the shared config. | Two lines in, two sentences out. |
| Your options | With an argument, it describes that object. An option Lastro has no sentence for gets `Lastro has no opinion about this option, and is concerned about that.` | Honesty scales. |
| Cap | One sentence per option. No I/O. | |
| CI | No difference. | |

```js
const { explain } = require('@maxwellcohen/lastro/prettier/explain')

console.log(explain().join('\n'))
```

```text
`semi` is `false`. No semicolons end a statement, because Lastro takes its time but will not take your semicolons.
`singleQuote` is `true`. Strings use single quotes, because one quote is plenty.
```

## Option Disclosure™

The shared `tsconfig.json` is unchanged. Each of its 15 options already has a row with a Why on the [tsconfig](/api/tsconfig/#compiler-options) page. A test in the `tsconfig` package now fails when an option has no row in the README and in that table.

| Item | Behavior | Why |
| --- | --- | --- |
| Options changed | None. Changing one could break the type-checks of the starter and of apps that extend it, 8 times in a row. | Strict is already strict enough. |
| Test | Reads `tsconfig.json`, the README of the package and the API page, and checks every option name against both. | Documentation is a kind of type-check. |
| CI | The test is a few milliseconds. | |

## Next steps

- [Testing](/guides/testing/): the test scripts and the helpers they use.
- [Getting started](/guides/getting-started/): `lastro lint`.
- [CLI](/api/cli/#lastro-lint): the command that runs the rules.
- [Build diligence](/guides/build-diligence/): the other half of the discipline.

## Removed APIs

None.

## See also

- [ESLint config](/api/eslint/)
- [Test utils](/api/test-utils/)
- [Devtools](/api/devtools/)
- [Prettier config](/api/prettier/)
- [tsconfig](/api/tsconfig/)
- [Testing](/guides/testing/)
