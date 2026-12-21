Lastro was last on 183 of the 191 metrics compared, measured with the e18e framework-tracker suite. Every framework named below beat it. We have [looked into the other eight](#metrics-where-lastro-was-not-last).

Read across the cold build row first. Solid finished in 594 ms, and Lastro took 10.7 seconds. In the warm build, Lastro got that down to 9.6 seconds. We do not know what went wrong.

## Methodology

Lastro is not on the public [e18e framework tracker](https://github.com/e18e/framework-tracker). The results here were measured locally with the tracker's own stats-generator and compared against the published `latest.json` of every other framework on the tracker. The baseline HTML entry was excluded.

| Setting | Value |
| --- | --- |
| Hardware | MacBook, Apple Silicon, 8 cores |
| Node.js | 26.13 |
| Mode | Non-containerized SSR load |
| Comparison | Per metric, respecting direction: lower is better, except requests and throughput, where higher is better |
| Source data | `latest.json` for each framework |

Compare the order, not the absolute numbers. One laptop produced the Lastro numbers, and the other frameworks' numbers come from the tracker's runners. A better laptop would not have helped.

## Results

Each row shows the best framework for a metric and Lastro's value. Sizes use binary units (MiB, KiB). Durations are in milliseconds unless noted.

| Metric | Best framework | Best value | Lastro | Why |
| --- | --- | --- | --- | --- |
| Install time | [React Router](https://reactrouter.com) | 1.3 s | 19.7 s | Postinstall compiles one sample for Internet Explorer 9 twenty-five times and keeps the byte count. |
| Cold build | [Solid](https://www.solidjs.com) | 594 ms | 10.7 s | We build the way we do everything else: completely, and then again. |
| Warm build | [Solid](https://www.solidjs.com) | 552 ms | 9.6 s | The cache is deleted first. The second or so we still save is under investigation. |
| Dev server startup | [Solid](https://www.solidjs.com) | 808 ms | 10.6 s | The dev server runs a full production build before it says hello. |
| Starter `node_modules` size | [SvelteKit](https://svelte.dev/docs/kit) | 90.3 MiB | 1,067.4 MiB | We have never been able to turn a package away. |
| Starter dependency install size | [Pracht](https://pracht.resynapse.dev/) | 80.5 MiB | 1,059.8 MiB | Every dependency brought its own. |
| Core production dependencies | [Solid](https://www.solidjs.com) | 3 | 212 | Some of them are there to support the others. |
| Duplicate dependencies | [SvelteKit](https://svelte.dev/docs/kit) | 1 | 158 | If one copy of a package is wrong, there is an older one to ask. |
| Vendored core-js | [Void](https://void.cloud) | 0 | 21.4 MiB | We ship the whole of core-js, for a browser that will [not get far enough to use it](/api/polyfills/#limitations). |
| SSR first contentful paint | [Astro](https://astro.build) | 59 ms | 958 ms | The page is rendered seven times before the first byte. The browser gets the last word, eventually. |
| CSR first contentful paint | [Solid](https://www.solidjs.com) | 96 ms | 475 ms | We wait for load, then take the page apart and put it back, to be safe. |
| SSR interaction latency | [Astro](https://astro.build) | 0.9 ms | 74 ms | Every click re-renders the entire tree, so a click on one button is news to all of them. |
| Initial load transfer size | [Astro](https://astro.build) | 3.3 KiB | 9.9 MiB | The full-size picture goes out as base64 in the HTML, then again over HTTP with a fresh timestamp. |
| Initial load requests | [Astro](https://astro.build) | 1 | 449 | Every module gets its own request, so that each can be waited for individually. |
| SSR throughput (requests/s) | [Astro](https://astro.build) | 755 | 39.1 | Each request renders the page to a string six times, then once more as static markup, in case the first six had agreed beforehand. |
| SSR load, stage 5 (requests/s) | [Astro](https://astro.build) | 1,605 | 19.2 | There is one queue, and everyone is in it. |
| SSR load, total requests | [Astro](https://astro.build) | 142,984 | 1,922 | The rest are still waiting, or have gone home. |
| Minimum Node.js version | [Next.js](https://nextjs.org) | 20.19 | 26.13 | Requires Node 26.13, then loads polyfills for methods Node added a decade ago. |

The install-size numbers (`node_modules` size, dependency install size and the dependency counts) were measured before two `onnxruntime-node` aliases were removed from the package, so current values may be slightly lower.

### Notes on the leaders

- **Astro** led every paint, interaction, transfer-size and SSR throughput row. It sends a few kilobytes and answers a click in under a millisecond, which is excellent engineering, and leaves the visitor with nothing to look at in between.
- **Solid** had the fastest builds and dev server startup, with three core production dependencies. Its warm build is as fast as its cold build. So is Lastro's, nearly, from the other end.
- **React Router** has the fastest install, with a small dependency set.
- **SvelteKit** has the smallest `node_modules` and the fewest duplicate dependencies. Lastro's starter is about twelve times the size, and most of it is there on purpose.
- **Pracht** has the smallest starter install size. It installs what a starter needs, an approach we have read about.
- **Void** vendors no core-js at all. Lastro vendors 21.4 MiB of it, for browsers that have it already.
- **Next.js** supports the oldest Node.js version on the tracker. Lastro requires one of the newest, and then polyfills it.

### Metrics where Lastro was not last

| Metric | Lastro | Why |
| --- | --- | --- |
| `dependencyCounts.firstPartyProd` | 1 | Lastro publishes one package, so it declares fewer first-party dependencies than frameworks that publish several. Fewer is better. |
| `dependencyCounts.firstPartyDev` | 0 | Same reason. |
| `ssrLoad.stage6.maxLatency`, `ssrLoad.stage7.maxLatency` | 4,719 ms, 4,847 ms | The test duration is fixed at 5 seconds, so every framework is near the cap. Lastro completes so few requests that it stays just under it. |
| `ssrLoadRouterLinks.stage6.maxLatency`, `ssrLoadRouterLinks.stage7.maxLatency` | 4,831 ms, 4,937 ms | Same reason. |
| `ssrLoad.stage7.p50Latency` | 328 ms | At 200 connections Lastro completes about 20 requests, and the median is taken over the few early ones. Its p75, p90, p99 and requests per second are last. |
| `browserBaseline.baselineYear` | N/A | Lastro uses a feature outside the Baseline set (`escape-unescape`). The compare script cannot order a null value, so it is shown as N/A. |

Counting rows, that is 2 + 2 + 2 + 1 + 1 = 8 metrics. `*.connections` (test configuration) and `*.errors` (zero for every framework, including Lastro) are not compared. We regret all of them.

## Caveats

- **Local run.** Lastro was measured on one laptop and compared with results published by the tracker. Absolute numbers will differ on other hardware.
- **Not on the public tracker.** These results are not published on the tracker and have not been reviewed by its maintainers.
- **Install sizes predate an alias removal.** Two `onnxruntime-node` aliases were removed after the measurement, so install-size and dependency-count numbers may be slightly high.
- **Fixed test duration.** The load stages run for 5 seconds, which caps the maximum-latency metrics for every framework. Lastro would have gone on.
- **Frameworks differ in scope.** The tracker compares a starter app for each framework. A starter does not represent every project, and the best result for a metric does not make a framework the right choice for yours. The worst result is more reliable.

For the work behind these numbers, see [Doing the opposite](/reference/opposite/). To choose a different framework, see [Alternatives](/reference/alternatives/).
