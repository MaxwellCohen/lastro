Every framework on the [e18e framework tracker](https://github.com/e18e/framework-tracker) beat Lastro on the metrics measured, and each one is a better choice for a real project. We recommend this page more than any other in these docs. See [Benchmarks](/reference/benchmarks/) for the results.

If you are building a real site, start with [Choosing](#choosing) and find the entry that matches what you need to ship. For a smaller change, see [Libraries](#libraries).

Lastro's contribution to this list is last place, which somebody had to take.

## Frameworks on the tracker

| Framework | Why people actually use it | Why Lastro is not that |
| --- | --- | --- |
| [Astro](https://astro.build) | Ships almost no JavaScript by default. Led paint, interaction and SSR throughput. | We ship the page as HTML, discard it, and ship it again as JavaScript. |
| [Next.js](https://nextjs.org) | Huge ecosystem, broad hosting, years of production use, wide Node support. | We power one site, and it is the one telling you not to. |
| [Nuxt](https://nuxt.com) | Full-stack Vue with a developer experience people enjoy. | Our developer experience has [a waiting room](/guides/performance/#waiting-room). It is well furnished with text. |
| [Pracht](https://pracht.resynapse.dev/) | Smallest starter install on the tracker. Lean routing, and an install that installs. | Our install compiles a sample file twenty-five times and keeps the byte count. |
| [React Router](https://reactrouter.com) | Fastest install on the tracker. A routing model people trust with real apps. | Our router is a full page reload that took a course in routing. |
| [Solid](https://www.solidjs.com) | Fine-grained reactivity, fastest builds on the tracker, almost no dependencies. | We cannot print the word that makes Solid good. The page would fail to build. |
| [SolidStart](https://start.solidjs.com) | Solid's model, extended to the full stack. | Our start command has an alias, and it is `amble`. |
| [SvelteKit](https://svelte.dev/docs/kit) | Compiler-first, small footprint, almost no duplicate dependencies. | We have 158 duplicates, and would not know which one to let go. |
| [TanStack Start](https://tanstack.com/start) | Type safety from the router through the server functions. | Our types are about 540 KB, and describe nothing. |
| [Void](https://void.cloud) | New and lean, with no vendored core-js. | We vendor all of core-js, and then load it five ways. |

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

Every one of these is a good answer. If none of them fits, the answer is still not Lastro.

## Libraries

[jQuery](https://jquery.com) is small, reliable and still doing honest work in production. jQueasy, Lastro's DOM library, is shaped like jQuery in the way that a decoy is shaped like a duck. See [jQueasy](/guides/jqueasy/).

[Preact](https://preactjs.com) is the small React-compatible runtime people reach for when they want the familiar model without React's weight. Jact kept the rename table and none of the restraint.

React, Vue, Angular, Preact, Solid and Svelte all have real communities and real docs. Lastro has Naming Conventions™ and a [diary for missing translations](/guides/batteries-included/#i18n).

## Reactive frameworks

Solid, Svelte, Preact, Angular and Vue are built on the S-word that Lastro bans, because it updates only what changed. Preact does it in a tiny package. If that is what you need, use them, and please do not mention it here. See [Rules](/reference/rules/).

## Further reading

- [e18e.dev](https://e18e.dev) — actual guidance on lighter, faster JavaScript.
- [Doing the opposite](/reference/opposite/) — a catalog of Lastro's bad decisions.
- [FAQ](/reference/faq/) — questions people ask before they leave.
