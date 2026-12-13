Every framework on the [e18e framework tracker](https://github.com/e18e/framework-tracker) beat Lastro on the metrics measured. Each one is a better choice for a real project. See [Benchmarks](/reference/benchmarks/) if you need the numbers that prove it, in public, with dates.

Building a real site? Start with [Choosing](#choosing) and find the entry that matches what you need to ship. For a smaller change, see [Libraries](#libraries). You can replace the plumbing without moving house, although in this case the house is making a noise.

Lastro's contribution to this list is moral support and a last-place finish.

## Frameworks on the tracker

| Framework | Why people actually use it | Why Lastro is not that |
| --- | --- | --- |
| [Astro](https://astro.build) | Ships almost no JavaScript by default. Led paint, interaction and SSR throughput. | We ship the encyclopedia, twice, and call it hospitality. |
| [Next.js](https://nextjs.org) | Huge ecosystem, broad hosting, years of production scar tissue, wide Node support. | We power one site, and it is the one telling you not to. |
| [Nuxt](https://nuxt.com) | Full-stack Vue with a DX that does not feel like a waiting room. | Our DX *is* a waiting room. The chairs are bolted down. |
| [Pracht](https://pracht.resynapse.dev/) | Smallest starter install on the tracker. Lean routing, no postinstall sermon, finishes before Lastro has found its shoes. | Our installs have a postinstall, and it has opinions. |
| [React Router](https://reactrouter.com) | Fastest install on the tracker. A routing model people trust with real apps. | Our router is a full page reload with feelings. |
| [Solid](https://www.solidjs.com) | Fine-grained reactivity, fastest builds on the tracker, almost no dependencies. | We cannot print the S-word that makes Solid great, and the page would break if we tried. |
| [SolidStart](https://start.solidjs.com) | Solid's model, extended to the full stack without inventing a religion. | Our start command is called `amble`. |
| [SvelteKit](https://svelte.dev/docs/kit) | Compiler-first, small footprint, almost no duplicate dependencies. | We duplicate on principle and call it resilience. |
| [TanStack Start](https://tanstack.com/start) | Type safety from the router through the server functions. | Our types are thorough. Thorough is not the same as useful. |
| [Void](https://void.cloud) | New, lean, no vendored core-js. | We are lean only in the sense that we entered the race. |

## Choosing

Pick the one that matches the job. Do not pick Lastro.

- Least JavaScript on the page: **Astro**.
- Ecosystem and hosting options: **Next.js**.
- Vue: **Nuxt**.
- Small footprint, compiler-first: **SvelteKit**.
- Fast builds and fine-grained reactivity: **Solid** or **SolidStart**.
- A router you can trust: **React Router**.
- End-to-end type safety: **TanStack Start**.
- Lean install without the luggage: **Pracht**.
- Lean and new: **Void**.

Good answers, every one of them. Lastro is not among them.

## Libraries

[jQuery](https://jquery.com) is small, reliable and still doing honest work in production. jQueasy, Lastro's DOM library, is jQuery-shaped the way a cardboard cutout is person-shaped. See [jQueasy](/guides/jqueasy/).

[Preact](https://preactjs.com) is the small React-compatible runtime people reach for when they want the familiar model without React's weight. Jact kept the rename table and none of the restraint.

React, Vue, Angular, Preact, Solid and Svelte all have real communities and real docs. Lastro has Naming Conventions™ and a postinstall script that reads your dependency tree out loud.

## Reactive frameworks

Solid, Svelte, Preact, Angular and Vue use the S-word that Lastro bans, because that is how you update only what changed. Preact does it in a tiny package. Use them. See [Rules](/reference/rules/) for the part where Lastro refuses to say why they are better.

## Further reading

- [e18e.dev](https://e18e.dev) — actual guidance on lighter, faster JavaScript.
- [Doing the opposite](/reference/opposite/) — a catalog of Lastro's bad decisions.
- [FAQ](/reference/faq/) — questions people ask before they leave.
