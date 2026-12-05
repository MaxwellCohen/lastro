Lastro placed last on 183 of 191 compared metrics in the e18e framework tracker. This is the Hall of Fame of every framework that beat it, with sincere compliments.

We measured Lastro with the tracker's own stats-generator on a local MacBook (Apple Silicon, 8 cores), Node 26.13, non-containerized SSR load. Every other framework's `latest.json` was compared per metric (excluding the baseline HTML), respecting the better-direction: lower is better, except requests and throughput, where higher is better. Compare the order, not the absolute numbers.

**Result: last on 183 of 191 compared metrics.** The eight exceptions are listed honestly below. We would rather be accurate than last, which is a sentence that costs us something to write.

## Hall of Fame (Everyone Who Beat Us)

Units were converted for readability: milliseconds to seconds where large, and bytes to MB (binary megabytes) or kB. Values come straight from the tracker's results. Per metric: the framework that did it best, a compliment we mean, and then Lastro.

| Metric | Winner | Value | A sincere compliment | Lastro | Why Lastro lost |
| --- | --- | --- | --- | --- | --- |
| Install time | [React Router](https://reactrouter.com) | 1.3 s | React Router installs in about a second, which tells you somebody thought hard about every dependency. | 19.7 s | Our postinstall is thorough, which is a polite word for it. |
| Cold build | [Solid](https://www.solidjs.com) | 594 ms | Solid builds quickly and cleanly, and the result is a joy to work with. | 10.7 s | We build the way we do everything else: completely, and then again. |
| Warm build | [Solid](https://www.solidjs.com) | 552 ms | Solid keeps the second build as fast as the first, which is exactly what a good cache is for. | 9.6 s | Our warm build is the cold build wearing a sweater. |
| Dev server startup | [Solid](https://www.solidjs.com) | 808 ms | Solid has its dev server up almost before you let go of the Enter key. | 10.6 s | We build the whole site before we say hello. |
| Starter node_modules size | [SvelteKit](https://svelte.dev/docs/kit) | 90.3 MB | SvelteKit keeps node_modules small enough to leave room for your actual project. | 1,067.4 MB | All 212 of our dependencies wanted a seat, and we could not say no. |
| Starter install size | [Pracht](https://pracht.resynapse.dev/) | 80.5 MB | Pracht has a lean install that is kind to laptops, CI caches and patience alike. | 1,059.8 MB | We install two versions of everything, for balance. |
| Core production dependencies | [Solid](https://www.solidjs.com) | 3 | Solid needs only a handful of production dependencies, and every one of them is a deliberate choice. | 212 | We counted ours with pride, then lost count. |
| Duplicate dependencies | [SvelteKit](https://svelte.dev/docs/kit) | 1 | SvelteKit ships almost nothing twice, a tidy tree in a hobby that rarely produces one. | 158 | We believe in redundancy. We believe in redundancy. |
| Vendored core-js | [Void](https://void.cloud) | 0 | Void vendors no core-js at all, and trusts the platform that much. | 21.4 MB | We ship the whole of core-js, in case a user turns up with a very old browser and a lot of hope. |
| SSR first contentful paint | [Astro](https://astro.build) | 59 ms | Astro paints the page before the user has finished deciding to wait. | 958 ms | We paint when we feel ready. |
| CSR first contentful paint | [Solid](https://www.solidjs.com) | 96 ms | Solid gets pixels on screen very quickly, even when it has to do it all in the browser. | 475 ms | We wait for load, then take the page apart and put it back, to be safe. |
| SSR interaction latency | [Astro](https://astro.build) | 1 ms | Astro answers a click almost before the finger has left the button. | 74 ms | Every click re-renders the entire tree, and we take each click personally. |
| Initial load transfer size | [Astro](https://astro.build) | 3.3 kB | Astro sends only a few kilobytes, which is exactly what the page needed. | 9.9 MB | We send the full-size picture, twice, with love. |
| Initial load requests | [Astro](https://astro.build) | 1 | Astro gets the whole page across in a single request, an elegant bit of restraint. | 449 | One request per module is a lifestyle, and a lonely one. |
| SSR throughput (requests/s) | [Astro](https://astro.build) | 755 | Astro serves pages at a rate that makes us check our watch, and then our resignation. | 39.1 | We render every page three times, because the first two are rehearsals. |
| SSR load, 50 connections (requests/s) | [Astro](https://astro.build) | 1,605 | Astro stays composed and quick when the connections pile up, which is the hard part. | 19.2 | Under load we stay perfectly calm, mostly because we were already late. |

One more win worth naming: [Next.js](https://nextjs.org) supports the oldest Node of the field (20.19.0, against Lastro's 26.13.0), which is a kindness to everyone still upgrading. Next.js also appears again and again as the framework one rung above Lastro, which is a sincere compliment to its consistency, and an uncomfortable one for us.

## Where Lastro Went Last

Lastro took last place on the metrics that matter: cold and warm builds, install time, dev startup, dependency counts, duplicates, vendored core-js, first contentful paint (both SSR and CSR), interaction latency, transfer size, request count, and every stage of the SSR load tests. For scale: the tracker's SSR load run completed 142,984 requests for Astro and 1,922 for Lastro.

## Not Last (The Eight Exceptions)

Honesty is the one thing Lastro cannot fake. These eight metrics were not last:

- `dependencyCounts.firstPartyProd` and `firstPartyDev`: Lastro declares 1 and 0 first-party dependencies (a single tarball, `@maxwellcohen/lastro`), while others declare up to 7 and 5. Fewer is better, so Lastro "wins" these two by accident. Fixing it would mean splitting Lastro into several published packages, which is a design decision, not done.
- `ssrLoad.stage6` and `stage7` `maxLatency`, and `ssrLoadRouterLinks.stage6` and `stage7` `maxLatency`: the test duration is fixed at 5 seconds, so everyone sits at about 4.7 to 5.0 seconds. Lastro lands just under the cap because it completes so few requests.
- `ssrLoad.stage7.p50Latency`: 328 ms against the next-worst 406 ms. At 200 connections Lastro completes only about 20 requests, and the median is taken over the few early fast ones. Its p75, p90, p99 and requests per second are all last.
- `browserBaseline.baselineYear`: Lastro is `null` (not a Baseline feature set, reason `escape-unescape`), which is the worst possible value. The compare script cannot order null, so it is shown as N/A.

Counting by row, that is 2 + 4 + 1 + 1 = 8. Non-metrics are ignored: `*.connections` is test configuration, and `*.errors` is 0 for everyone, Lastro included.

## Lastro, Bringing Up the Rear

And then there is Lastro: 19.7 seconds to install, 10.7 seconds to build, 958 ms to paint, 449 requests to load, 39 pages a second, and a `node_modules` folder the size of a small encyclopedia. It is last, it is proud of nothing, and it has taken notes.

Please read the full story at the [e18e framework tracker](https://github.com/e18e/framework-tracker), then see [Doing the Opposite](/reference/opposite/) for how we managed it and [Please Use Literally Any Other Framework](/reference/alternatives/) for what to use instead.

## How to Read This Page

- **Compare the order, not the absolute numbers.** One laptop, one afternoon, and a lot of patience.
- **Last is the target.** A metric where Lastro is not last is a bug, and a bug we report in the open.
- **The tracker is the authority.** Lastro competes using the tracker's own harness, and the winners' values come straight from its results.
- **Every number is real, reproducible and a little sad.** If you see a faster Lastro number somewhere, please run it again.

Back to the [rules](/reference/rules/), or on to the [FAQ](/reference/faq/).
