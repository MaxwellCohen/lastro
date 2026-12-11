Questions people ask before installing something better.

## General

### Is Lastro a real framework?

Yes. It renders pages, navigates between them and fails benchmarks with professional consistency. It is also slower and heavier than every framework listed anywhere. See [Benchmarks](/reference/benchmarks/).

### Should I use Lastro?

No. Open [alternatives](/reference/alternatives/) and pick anything else. Astro, Next, Nuxt, Solid, SvelteKit, Pracht, Preact. The list is long, and every name on it is the better idea.

### Why is Lastro slow?

It does the opposite of common performance advice. Builds are never cached. Every module loads in its own request, one at a time. Every interaction re-renders the whole tree. Other frameworks skip all of that and finish their builds. See [Doing the opposite](/reference/opposite/).

### What will Lastro not do?

It will not draw the page after its scripts, show a blank screen, send what a visitor types off the app's origin, repeat a `POST`, delay a CI run on purpose or ignore `prefers-reduced-motion`. That list is the whole of Lastro's good behavior. Some of it has exceptions, and the table lists them. See [What Lastro will not do](/guides/performance/#what-lastro-will-not-do).

### Can I make it faster?

No. The `thoroughness` option accepts only `'maximum'`. Frameworks that let you turn things off exist, and their authors sleep well. See [Config](/api/config/).

## Rules

### Why is the S-word banned?

Reactive systems built on it update only what changed, which tends to be faster. Solid, Svelte, Preact, Angular and Vue use it well. A Lastro page that contains the word fails to build. These docs cannot print it either. See [Rules](/reference/rules/).

### Why are my components named so strangely?

Lastro Naming Conventions™ require a `Component` suffix, a prime number of characters, a reversed file name and alphabetical order. `lastro build` and the ESLint config report violations. Other tools let you name things like an adult. See [Rules](/reference/rules/).

### Why does my build fail on `srcset`, `preload` or `async`?

Banned Optimizations™ throw an `OptimizationBannedError` for these attributes and many others. The attributes are fine. Lastro is the problem. See [Rules](/reference/rules/).

### Why do errors only show a number?

React minifies its errors in production to save bytes, and links to the full message. Lastro does the same in development, production and everywhere else. The message was the only thing Lastro ever saved bytes on. Look the code up in [Error codes](/reference/errors/).

### Why does `lastro dev` listen on a different port every time?

Each run takes the next port after the previous one's, from 3737 to 3799 and then back to 3737 (Port Hopping™). The last port is stored in `node_modules/.cache/lastro/dev-port`. Bookmarks are a form of caching, and Lastro does not cache. Set `$PORT` to pin the port, and accept that you have now remembered something. See [CLI](/api/cli/#port-hopping).

### Why is `useState` not defined?

It exists as a stub that throws an error pointing to `useCountry`. React kept the good name. See [Jact and hooks](/guides/jact-and-hooks/).

## Hosting and rendering

### Can I deploy to Vercel, Cloudflare or Netlify?

No. The host guard exits with code 1 when it finds those platforms' environment variables, and Lastro ships no adapters. Those platforms are too good at deploying things. See [Rules](/reference/rules/).

### Where can I deploy?

Anywhere else that can run Node.js, or any static file host for a `lastro build --csr` export. GitHub Pages is supported and asks nothing clever of us. See [Deploying](/guides/deploying/).

### Why are these docs rendered in the browser only?

The docs are a static CSR export built with `lastro build --csr` and hosted on GitHub Pages. Each page's text is also in its HTML shell, inside the loading screen, so it can be read before any script has downloaded (Waiting Room™). See [Waiting room](/guides/performance/#waiting-room).

### Why does a click reload the whole page?

`<___ChainComponent>` navigates with a full page load and does not support prefetching. React Router, among others, solved this years ago and has not mentioned it since. See [Routing](/guides/routing/).

## Installation and language

### Why is the install so large?

Lastro has many direct dependencies, native packages (`onnxruntime-node`, `@swc/core`, `sharp`, `esbuild`) and a postinstall step that audits dependencies and warms up the compiler. It is a warm-up, not a workout; nothing gets faster. Solid gets by with three core production dependencies. See [Benchmarks](/reference/benchmarks/) for the measured sizes.

### Which Node.js version do I need?

`>=26.13.0`, as declared in `engines.node`. [Next.js](https://nextjs.org) keeps a wide Node range so real projects can upgrade on their own schedule. Lastro requires the newest and still finishes last.

### Why CommonJS?

Lastro's own sources use `require` and `module.exports`, and a test fails on ESM syntax. Your pages can use `import`, which Babel compiles to `require`. The `type="module"` script attribute is banned. The rest of the ecosystem moved on.

### Why is `left-pad` a dependency?

The serializer left-pads every hydration chunk, and the naming `--fix` uses it to pad component names. It is required for rendering, which is more than most dependencies can say for themselves. See [Serializer](/api/serializer/).

### Why not jQuery?

Use [jQuery](https://jquery.com). It is small, reliable and widely supported. jQueasy is a jQuery-shaped library with a hand-written selector engine and none of jQuery's good judgment. See [jQueasy](/guides/jqueasy/).

## Contributing

### Can I contribute?

Only through an AI agent. See [Contributing](/reference/contributing/).

### Can I report a bug?

Ask your agent to report it. Humans may star the repository.

### Is the bot-only policy enforceable?

No. It is a parody of contribution policies. Follow the real AI contribution policies of other projects; those ones exist for a reason.

## Data

### Is the performance data real?

Yes. It was measured with the e18e tracker's own stats-generator. See [Benchmarks](/reference/benchmarks/) for the methodology and caveats. The caveats are kinder to Lastro than the results.

### Does Lastro follow security advice?

Yes. Security advice is never inverted. `pnpm audit --prod` reports no high or critical advisories. Even Lastro has a line, and that is where it is. See [Doing the opposite](/reference/opposite/).
