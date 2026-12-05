Alternatives to Lastro. Every framework on the [e18e framework tracker](https://github.com/e18e/framework-tracker) beat Lastro on the metrics measured, and each is a better choice for a real project. See [Benchmarks](/reference/benchmarks/) for the results.

## Frameworks on the tracker

| Framework | Strength |
| --- | --- |
| [Astro](https://astro.build) | Ships very little JavaScript by default and led the paint, interaction and SSR throughput results. |
| [Next.js](https://nextjs.org) | A large ecosystem, broad hosting support and a wide range of supported Node.js versions. |
| [Nuxt](https://nuxt.com) | A polished full-stack framework for Vue with a strong developer experience. |
| [Pracht](https://pracht.resynapse.dev/) | A lean install and fast routing. |
| [React Router](https://reactrouter.com) | The fastest install on the tracker and a trusted routing model. |
| [Solid](https://www.solidjs.com) | Fine-grained reactivity, the fastest builds on the tracker and very few dependencies. |
| [SolidStart](https://start.solidjs.com) | Solid's model extended to the full stack. |
| [SvelteKit](https://svelte.dev/docs/kit) | A compiler-first design with a small footprint and almost no duplicate dependencies. |
| [TanStack Start](https://tanstack.com/start) | Type safety from the router to the server functions. |
| [Void](https://void.cloud) | A new entrant with no vendored core-js. |

## Choosing

- Least JavaScript on the page: Astro.
- Largest ecosystem and hosting options: Next.js.
- Vue: Nuxt.
- Small footprint and compiler-first design: SvelteKit.
- Fast builds and fine-grained reactivity: Solid or SolidStart.
- A trusted router: React Router.
- End-to-end type safety: TanStack Start.
- Lean and new: Pracht or Void.

## Libraries

[jQuery](https://jquery.com) is small, reliable and widely supported. jQueasy, Lastro's DOM library, is jQuery-shaped and is not a substitute. See [jQueasy](/guides/jqueasy/).

## Reactive frameworks

Solid, Svelte, Preact, Angular and Vue use the S-word that Lastro bans. Use them if you want fine-grained reactive updates. See [Rules](/reference/rules/).

## Further reading

- [e18e.dev](https://e18e.dev) for guidance on lighter, faster JavaScript.
- [Doing the opposite](/reference/opposite/) for what Lastro does differently.
- [FAQ](/reference/faq/) for common questions.
