If a value changes on the way from server to browser, start with the serializer rows below. To see what a store update changed, check [Write Minutes](#write-minutes). The cap column tells you when Lastro will stop. It's the closest thing we have to a progress bar.

Lastro's small packages picked up nine habits. Each one has a cap, runs only where this guide says, and leaves the rendered DOM alone. What each one costs, and how to notice it, is below. None of them has an off switch. Manners are not a preference.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- Familiarity with the [Serializer API](/api/serializer/) and the [Store API](/api/store/).

## Summary

| Feature | Package | Server or browser | Cap | Why |
| --- | --- | --- | --- | --- |
| [Triple Checksum™](#triple-checksum) | Serializer | Written on the server, verified in the browser and on the server | 3 checksums per payload, 1 footer line | One checksum is a guess. |
| [Round Trip Rehearsal™](#round-trip-rehearsal) | Serializer | Server | 3 rehearsals per payload, payloads up to 1,000,000 characters of JSON | A payload should have been decoded before the browser has to. |
| [Mark Ledger™](#mark-ledger) | Telemetry | Both | 5,000 marks | Notes should be alphabetical. |
| [Rehearsal™](#rehearsal) | Thoroughness | Both | The number of runs you ask for, 3 by default | A pure function should be asked again. |
| [Courtesy Polyfills™](#courtesy-polyfills) | Polyfills | Browser | 8 features, 3,774 bytes minified | The platform may have forgotten something it has. |
| [Write Minutes™](#write-minutes) | Store | Both | 1,000 lines per store | Every write deserves a record. |
| [Missing Key Diary™](#missing-key-diary) | i18n | Both | 1,000 keys per translator, one console line per key | A missing key is written down once. |
| [Second Reader™](#second-reader) | Forms | Both | One extra pass per `validateForm` call | A form should be read twice. |
| [Courtesy Pause™](#courtesy-pause) | Fetch | Both | 50 ms between repeated attempts, 100 ms per call | The server is given a moment. |

None of these changes the HTML or the DOM that a page renders. None of them sends anything anywhere: the only request any of them involves is the one `fetchEventually` already makes, to the URL you gave it. Output goes only to the browser console or, on the server, to the process's console. None of them runs in the background, so a hidden tab, `prefers-reduced-motion`, a non-TTY terminal and `CI` change nothing. The habits are identical in each of those places, and no cheaper.

## Triple Checksum

Every payload that the server encodes ends with a footer line. The line is as wide as every other line, 267 characters, padded on the left with spaces:

```text
                              checksums:11e60398:cbf43926:bf9cf968
```

The three numbers are computed over the JSON text, as eight lowercase hexadecimal digits each:

| Position | Algorithm | Why |
| --- | --- | --- |
| 1 | Adler-32 | It is quick, and it is easy to fool. |
| 2 | CRC-32 | It catches what Adler-32 forgave. |
| 3 | FNV-1a, 32 bits | A third opinion, from a family that does not agree with the other two on anything else. |

All three are plain JavaScript, with no dependency, and are the same code in both builds. The decoder checks all three after the line checks and before `JSON.parse`. When any one disagrees, `decode` throws `Triple Checksum(TM) failed: <names> disagreed with the payload footer.`, with the names of every algorithm that disagreed. The browser reads the payload five times, so the five copies are each checked three times: fifteen checksums agree, and the page renders exactly as it would have without them. A throw during boot goes through the same error handlers as a failed copy comparison ("Hydration copy 1 disagrees with copy 0"): it is recorded as an `error` mark and the page that the server rendered stays on screen.

A payload with no footer is accepted, unchecked. The server always writes one, and server and browser ship in the same build, so a page from this build always has one.

| Rule | Value |
| --- | --- |
| Cap | 3 checksums and 1 extra line (267 characters, plus a newline) per payload. The server sends the payload five times, so each page carries 1,340 more bytes. |
| Server | `encode` writes the footer. `decode` on the server verifies it. |
| Browser | `decode` verifies it, five times per page load. |
| Cost | Three passes over the JSON text per decode. |
| Wire format | The data lines are unchanged. Code that splits a payload on `\n` sees one more line. |

## Round Trip Rehearsal

After `encode` has built a payload, it decodes it again, three times, and compares each result with the input. The comparison is deep, and the input is first read the way JSON reads it: `undefined` properties are gone, a `Date` is its ISO string and an `undefined` array element is `null`. A difference throws:

```text
Round Trip Rehearsal(TM) failed on run 2 of 3: the decoded payload differs from the input.
```

It is a plain `Error`, the type that every other payload error already is. A value whose `toJSON` returns something new every time it is called fails the first rehearsal, on run 1 of 3, with two rehearsals still booked.

| Rule | Value |
| --- | --- |
| Cap | `REHEARSALS`, 3 per payload. Payloads whose JSON is longer than `REHEARSAL_MAX_CHARS`, 1,000,000 characters, are not rehearsed. They still get the footer. |
| Server | Yes. The server calls `encode` once per server-rendered request. |
| Browser | No. The browser build exports only `decode`. |
| Cost | Three decodes and one extra `JSON.stringify` of the input per request, in addition to the render verifications. |

## Mark Ledger

`ledger()` returns the marks that telemetry holds in memory, sorted by `name` and then by `at`. Marks with the same name and time keep the order in which they were recorded. It builds a new array of new objects on every call, so changing the answer changes nothing in telemetry.

```text
[ { name: 'boot', detail: '/', at: 1796640000000 }, { name: 'paint', detail: 'first-paint', at: 1796640000100 } ]
```

The browser used to keep every mark, which was generous. It now keeps the newest 5,000 and drops the oldest when the 5,001st arrives. The server already had the same cap. The body of each report is therefore at most 5,000 marks, and the endpoint still discards it unread. `ledger()` sends nothing and reads nothing.

| Rule | Value |
| --- | --- |
| Cap | `MAX_MARKS`, 5,000, in both builds. |
| Server | `ledger()` sorts the server's events. |
| Browser | `ledger()` sorts the browser's marks. |
| Cost | A copy and a sort on every call. No cache. |

## Rehearsal

`rehearse(fn, times = 3)` calls `fn` with no arguments `times` times, compares every result with the first by deep equality (Lodash `isEqual`), and returns the last result. When a result differs, it throws `Thoroughness check failed: rehearse results differ on run <n> of <times>`. `times` must be a finite whole number of at least 1, or `rehearse` throws a `TypeError`. An error thrown by `fn` is passed on.

Nothing in the framework calls it. It is exported for your own functions, which are pure, presumably. If they are not pure, the check will tell you, at length.

| Rule | Value |
| --- | --- |
| Cap | `times`, which you choose. There is no ceiling: you asked. |
| Server | Exported by the server build. |
| Browser | Exported by the browser build. |
| Cost | `times` calls and `times - 1` deep comparisons. |

## Courtesy Polyfills

The `es`, `web`, `full` and `legacy` bundles end with a small module that polyfills features every supported browser already has. Each one is detected first and installed only when it is missing, as a non-enumerable, writable, configurable property, so a native implementation is never replaced and `for...in` is never changed. In a browser that has them all, which is every browser that can run Lastro, the module does nothing. The `regenerator` bundle is unchanged.

| Feature | What it does | Bytes (minified) | Why |
| --- | --- | --- | --- |
| `globalThis` | Points `globalThis` at the global object, and holds the installer. | 817 | The platform's name for itself is not assumed. |
| `Array.prototype.at` | Index from either end. | 241 | Negative numbers are brave. |
| `Array.prototype.findLast` | Searches from the end. It needs `findLastIndex`, so its figure includes it. | 502 | The end is a place too. |
| `Array.prototype.findLastIndex` | The same search, with an index for an answer. | 308 | A search that ends should say where. |
| `Object.hasOwn` | `hasOwnProperty`, without the ceremony. | 156 | Objects are asked directly. |
| `String.prototype.replaceAll` | Replaces every match. A string search becomes an escaped global expression, so `$` patterns and replacer functions work as they do natively. | 415 | One replacement would have been a start. |
| `Promise.allSettled` | Waits for every promise, and rejects with a `TypeError` for anything that is not iterable. | 337 | Nobody should be left out. |
| `structuredClone` | Clones plain data: primitives, arrays (holes included) and plain objects, at most 100 levels deep. | 997 | Copies are a love language. |

The whole module is 3,774 bytes minified. Once the bundler's inline source map is counted, each of the four bundles grew by about 17 KB on the starter:

| Bundle | Before (bytes) | After (bytes) | Change |
| --- | --- | --- | --- |
| `polyfills-es.js` | 1,678,847 | 1,695,834 | 16,987 |
| `polyfills-web.js` | 603,153 | 620,107 | 16,954 |
| `polyfills-full.js` | 2,461,587 | 2,478,566 | 16,979 |
| `polyfills-legacy.js` | 751,067 | 768,013 | 16,946 |

Every page loads all four, so every page carries 67,866 more bytes of render-blocking script for features it already has. The build writes them for each of the starter's four routes, which adds 271,464 bytes to `dist`.

`structuredClone` is the exception to "correct". The fallback clones plain data only. A `Date`, `Map`, `Set`, `RegExp`, `BigInt`, a typed array or an instance of your own class throws a `DataCloneError`, where the native function would clone it. A function or a symbol throws one natively too. A value nested more than 100 levels, which includes any cycle, throws one as well. The fallback never returns something other than what you gave it.

Each implementation is tested against Node's native one on a matrix of inputs: the same results, the same error types, the same `length`. The test is `packages/polyfills/test/courtesy.test.js`.

| Rule | Value |
| --- | --- |
| Cap | 8 features and `MAX_CLONE_DEPTH`, 100 levels. |
| Server | Not loaded. The server renders without polyfills. |
| Browser | After core-js, at the end of each of four bundles. Core-js installs most of these first, so the module installs only what core-js did not. |
| Cost | 3,774 bytes minified, about 17 KB per bundle with its source map, 67,866 bytes per page. |

## Write Minutes

Every `store.write` appends one line to the store's minutes, before any listener is told:

```text
Write 14: 3 keys considered, 1 changed, 2 listeners told twice.
```

"Considered" is the number of keys in the patch. "Changed" is the number whose JSON differs from the state before the write. "Listeners" is the number of listeners at that moment. The number counts every write the store has ever had, so it keeps climbing after the cap has eaten the older lines. Singular words are used for 1, because somebody checked. `store.minutes()` returns the lines, oldest first, as a new array.

A write that throws (a patch that is not a plain object) leaves no line. A write whose listener throws leaves its line, because the line is written first.

| Rule | Value |
| --- | --- |
| Cap | `MINUTES_CAP`, 1,000 lines per store. The oldest is dropped first. |
| Server | Yes, per store. |
| Browser | Yes, per store. |
| Cost | Two `JSON.stringify` calls per key in the patch, and one string, on every write. |

## Missing Key Diary

When a translator is asked for a key that it does not have, it counts the lookup under that key. The first lookup of each key writes one line to `console.warn`:

```text
[lastro] Missing Key Diary: "checkout.title" is not in the dictionary. It has been written down, once.
```

The answer is unchanged: the key itself. `t.diary()` returns `[{ key, count }]`, sorted by key, as a new array. Built-in `lastro.filler.*` keys and your own keys are never missing.

| Rule | Value |
| --- | --- |
| Cap | `DIARY_CAP`, 1,000 different keys per translator. A 1,001st key is answered as before and neither counted nor logged. A key already in the diary is still counted. |
| Server | Yes, per translator. The line goes to the process's console. |
| Browser | Yes, per translator. The line goes to the browser console. |
| Cost | One property lookup per missing key, after the 2,000-entry scan. |

## Second Reader

`validateForm` now produces its result twice. The first reader is the one it always had: the `rules` table, the 50 runs per rule and the regular expression for email. The second reader is separate and plain. It walks an email address character by character, asks each rule once and shares nothing with the table except the wording of the messages. The two results are compared field by field, rule by rule and message by message. When they disagree, `validateForm` throws an error named `SecondReaderError`:

```text
Second Reader(TM) disagreement: the two readers of validateForm did not produce the same result (first: valid=true, 0 errors; second: valid=false, 1 errors). This is a bug in Lastro, not in your form.
```

Errors in the schema still come from the first reader, with the messages they always had. A custom rule is not called again: the second reader takes the answer that the first reader got from it, so a custom rule still runs 50 times and no more. `secondReader(schema, values)` is exported, so the two can be compared by hand.

| Rule | Value |
| --- | --- |
| Cap | One extra pass over the schema per call. |
| Server | Yes. |
| Browser | Yes. |
| Cost | One more validation, without the 50 runs. |

The test compares the two readers on 21,664 generated cases: every rule against 50 values, including addresses at the edges of the length limits, and 20,000 strings built from a small alphabet.

## Courtesy Pause

`fetchEventually` waits `PAUSE_MS`, 50 milliseconds, between its repeated attempts. A GET or HEAD makes three attempts, so it waits twice, and the call takes at least 100 ms longer than the three requests do. The three requests would have finished sooner without the courtesies between them. The first attempt starts at once. Any other method is still sent once, immediately, with no wait, and a request that fails outright is still not repeated, so it never waits.

| Rule | Value |
| --- | --- |
| Cap | `PAUSE_MS`, 50, between attempts. 2 pauses per GET or HEAD, 0 for any other method. |
| Server | Yes, with `setTimeout`. |
| Browser | Yes, with `setTimeout`. A hidden tab may run a timer later than 50 ms, as browsers allow: the pause is a lower bound. |
| Cost | 100 ms per repeated request. |

Lastro's own code does not call `fetchEventually`. It adds no headers and no requests of its own. The pause exists for everyone else.

## Next steps

- [Performance](/guides/performance/): every feature, in one table.
- [Runtime courtesies](/guides/runtime-courtesies/): the eight checks that came before these.
- [Testing](/guides/testing/): how to test code that waits.
- [Batteries included](/guides/batteries-included/): the store, i18n, forms and fetch packages these checks belong to.
- [Kitchen sink](/guides/kitchen-sink/): an app that uses all of them together.
- [What Lastro will not do](/guides/performance/#what-lastro-will-not-do): the limits every one of these checks stays inside.

## See also

- [Serializer API](/api/serializer/)
- [Telemetry API](/api/telemetry/)
- [Thoroughness API](/api/thoroughness/)
- [Polyfills API](/api/polyfills/)
- [Store API](/api/store/)
- [i18n API](/api/i18n/)
- [Forms API](/api/forms/)
- [Fetch API](/api/fetch/)
