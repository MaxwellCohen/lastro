Known limitation: Lastro does not work in Internet Explorer 9 (IE9), although the client compiler targets it. Babel runs `@babel/preset-env` with `targets: { ie: '9' }`, and every module it compiles parses as ES5. The polyfill bundles, vendored scripts and runtime do not. This page lists what happens when IE9 opens a Lastro site, the cases where the polyfills cannot help in any browser, and how to check a build yourself.

> [!WARNING]
> Lastro does not work in Internet Explorer 9. Do not use it for a site that has to. Do not use it for a site that does not have to, either. See [alternatives](/reference/alternatives/).

## IE9 fixes are not wanted

We are not looking for IE9 fixes. Pull requests that make Lastro work in Internet Explorer 9 will not be accepted. This page documents the limitation. It is not a list of things to fix.

## What IE9 does

The scripts in a route's script list run in order. In IE9 the page fails at the first step that can fail, and then at every step after it.

| Step | What IE9 does | Source | Why |
| --- | --- | --- | --- |
| `polyfills-es.js`, `-web.js`, `-full.js`, `-regenerator.js`, `-legacy.js` | `SyntaxError` on the first character. Nothing is polyfilled. | `bundlePolyfills` in `build/assets.js` runs esbuild with `target: 'es2015'`, so each bundle opens with `(()=>{`. | The polyfills arrived for IE9 in a syntax IE9 had to be polyfilled to read. |
| `vendor/async.js` | `SyntaxError`. `async` is never defined. | `async` 3 ships `function apply(fn, ...args)`, copied as is. | Rest parameters are a rest from support. |
| `registry.js`, `run.js` | They parse and run. `__lastro.boot` requests `modules.json` and waits for `x.onload`. | `fetchAsync` in `client-runtime/registry.js`. | IE9's `XMLHttpRequest` has no `onload` event. That arrived in IE10. The request succeeds and nobody hears about it. |
| Route modules | Never requested. | The waterfall starts from the `onload` above. | The modules are ES5, and IE9 could have read every one of them. |

The result:

- **Server rendering:** the server markup stays on screen and never hydrates. Links still work as plain links.
- **Static export (`render: 'client'`):** the empty shell and the loading screen stay forever. The loading screen uses flexbox, `inset`, `min()` and custom properties, none of which IE9 supports, so it is not laid out as intended.
- **Everywhere:** the receipt `<iframe hidden>` is visible, because IE9 ignores the `hidden` attribute. The fonts are WOFF2, which IE9 cannot load, so text waits out the `font-display: block` period and then uses the fallback font. `.lastro-badge` uses `display: flex` and `gap`.

## Where the polyfills fail outside IE9

These cases do not need an old browser.

- **Bare globals in `probeFeatures`.** The probe reads `SharedWorker`, `PaymentRequest` and other globals without `typeof`. A browser that lacks one throws a `ReferenceError` and the page never mounts, for example Chrome for Android (no `SharedWorker`) and Firefox (no `PaymentRequest`). core-js polyfills neither, so loading all five bundles changes nothing.
- **The `/legacy` guard.** `polyfills/legacy` checks `globalThis._babelPolyfill` before loading `babel-polyfill`. If you import `@maxwellcohen/lastro/polyfills/legacy` in a browser without `globalThis` and the core-js bundles have not run, the guard throws a `ReferenceError` before the polyfill it guards can load.
- **Your own modern dependencies.** Client modules from `node_modules` go through Babel, so their syntax is lowered. Vendored scripts in `dist/client/vendor/` are copied as is, and the polyfill bundles are not lowered past ES2015.

## Check it yourself

Parse every client script as ES5, which is what IE9 accepts:

```bash
lastro build
for f in $(find dist -name '*.js' -not -path 'dist/server/*'); do
  npx --yes acorn@8 --ecma5 --silent "$f" 2>/dev/null || echo "not ES5: $f"
done
```

In the starter, this lists the five polyfill bundles in each route and `vendor/async.js`. Every compiled module passes.

## See also

- [@maxwellcohen/lastro/polyfills](/api/polyfills/)
- [CLI Commands](/api/cli/)
- [Performance (There Is None)](/guides/performance/)
