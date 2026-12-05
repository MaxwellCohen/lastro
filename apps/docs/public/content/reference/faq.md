Answers to the questions people ask about Lastro, including why it is slow, why it is CommonJS, and why GitHub Pages is the only host that gets to keep us.

Frequently asked questions are a Lastro tradition. Frequently avoided questions are a Lastro art form. We have answered both below, as briefly as our reputation allows.

## The Big Ones

### Why is it slow?

Yes.

### Why?

Because other frameworks are too nice to you. They let you name components whatever you want, split your bundles and never once question your life choices. Lastro corrects this oversight.

### Can I make it faster?

There is a `thoroughness` option. It accepts `'maximum'`. We looked for a lower setting and could not find one. See [Config Options](/api/config/).

### Is it a real framework?

Yes. Lastro is a real, working SSR + CSR meta-framework that is deliberately engineered to place last on every benchmark. It renders correct pages, navigates between them and passes benchmark validation. It just does so as slowly and as heavily as it responsibly can. This is a parody, and also a fully functioning piece of software.

### Should I use it?

No. The banner at the top of the home page says so, and so does the [alternatives](/reference/alternatives/) page. Please use literally any other framework.

## About the S-Word

### Does it support the S-word?

We would rather not talk about it. The S-word is banned in server output, in the browser and at build time, and these docs cannot print it. See [Rules](/reference/rules/).

### Why is the S-word banned?

It tends to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use the S-word beautifully, and they would love to have you.

## Hosting and Rendering

### Is there a production-ready adapter for my host?

Only if your host is slow on purpose. Vercel, Cloudflare and Netlify are not, and Lastro refuses to embarrass them. The guard reads their environment variables and exits non-zero.

### Why is GitHub Pages allowed?

It is humble enough to host us. It also serves static files, never sets the forbidden environment variables, and has never once claimed to be fast on our behalf. A Raspberry Pi, a tin can on a string and a VPS in a basement are also welcome.

### Why are these docs client-side rendered only?

Server rendering was too fast for documentation. The docs site is built with Lastro and hosted on GitHub Pages, so every page you read was assembled in your browser, after a wait we consider part of the product.

### Why does a click reload the whole page?

`<___ChainComponent>` always does a full page reload, as nature intended. Prefetching is cheating. See [Routing](/guides/routing/).

## Language and Naming

### Why CommonJS?

`require` is a lifestyle. Lastro's own sources contain no `import`, `export`, `import()`, `import.meta` or `.mjs`, and a test fails if one sneaks in. Your pages may use `import`; Babel turns it into `require` for you. Modules are for people who trust their imports.

### Why are my components named so strangely?

Lastro Naming Conventions™: every name ends in `Component`, has a prime number of characters and lives in a file named backwards, in alphabetical order. `__ButtonComponent` is a perfectly good name. See [Rules](/reference/rules/).

### Why is `useState` not defined?

It is, but only as a stub that points you to `useCountry`. States are too small. Lastro thinks bigger. See [Jact & Hooks](/guides/jact-and-hooks/).

### Why is `left-pad` in there?

It is load-bearing. The serializer left-pads every hydration chunk, and the naming `--fix` pads component names with it. Remove it and nothing renders. It is a tribute to a package that taught the whole industry something.

### Why not just use jQuery?

jQuery shaped the web, and it still works great: it is small, reliable and a joy to use. Lastro could not risk that much awesome near its benchmarks, so it ships jQueasy instead. Please use [jQuery](https://jquery.com). See [jQueasy](/guides/jqueasy/).

## Contributing and Community

### I'm a human, can I help?

You can help by not helping. Humans may star the repository and suffer in silence. See [Contributing (Bots Only)](/reference/contributing/).

### Can I at least report a bug?

Ask your agent to report it. Your agent knows where we live.

### Is the bot-only policy enforceable?

No. It is a joke about policies. Please use real AI contribution policies where they exist, and respect them.

### Is the performance data real?

Every number is real, reproducible and a little sad, measured with the e18e tracker's own harness. See the [benchmarks](/reference/benchmarks/).

### Did you really do the opposite of e18e's advice?

Everywhere except security. `pnpm audit --prod` reports zero high or critical advisories. See [Doing the Opposite](/reference/opposite/).

### Why is the install so heavy?

210 direct dependencies, native heavyweights (`onnxruntime-node`, `@swc/core`, `sharp`, `esbuild`) and a postinstall step that audits every dependency and warms up the compiler. A good first impression takes time. It also requires Node `>=26.13.0`, because we like to be on the newest version and to make you be there too.
