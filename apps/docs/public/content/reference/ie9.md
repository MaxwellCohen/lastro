This is a known limitation. Lastro says it targets Internet Explorer 9. The client compiler does: Babel runs `@babel/preset-env` with `targets: { ie: '9' }`, and every module it compiles parses as ES5. Nothing else in the page was told. This page lists what actually happens when IE9 opens a Lastro site, and the cases where the five polyfill bundles cannot help, in IE9 or anywhere else.

> [!WARNING]
> Lastro does not work in Internet Explorer 9. Do not use it for a site that has to. Do not use it for a site that does not have to, either. See [alternatives](/reference/alternatives/).

## What IE9 actually does

The scripts in a route's script list run in order. In IE9 the page fails at the first step that can fail, and then at every step after it.

| Step | What IE9 does | Source | Why |
| --- | --- | --- | --- |
| `polyfills-es.js`, `-web.js`, `-full.js`, `-regenerator.js`, `-legacy.js` | `SyntaxError` on the first character. Nothing is polyfilled. | `bundlePolyfills` in `build/assets.js` runs esbuild with `target: 'es2015'`, so each bundle opens with `(()=>{`. | The polyfills arrived for IE9 in a syntax IE9 had to be polyfilled to read. |
| `vendor/async.js` | `SyntaxError`. `async` is never defined. | `async` 3 ships `function apply(fn, ...args)`, copied as is. | Rest parameters are a rest from support. |
| `registry.js`, `run.js` | They parse and run. `__lastro.boot` requests `modules.json` and waits for `x.onload`. | `fetchAsync` in `client-runtime/registry.js`. | IE9's `XMLHttpRequest` has no `onload` event. That arrived in IE10. The request succeeds and nobody hears about it. |
| Route modules | Never requested. | The waterfall starts from the `onload` above. | The modules are ES5, and IE9 could have read every one of them. |

The result:

- **Server rendering:** the server markup stays on screen and never hydrates. Links still work as plain links. This is the fastest Lastro has ever been.
- **Static export (`render: 'client'`):** the empty shell and the loading screen stay forever. The loading screen uses flexbox, `inset`, `min()` and custom properties, none of which IE9 supports, so it is not centered either.
- **Everywhere:** the receipt `<iframe hidden>` is visible, because IE9 ignores the `hidden` attribute. The fonts are WOFF2, which IE9 cannot load, so the page waits on `font-display: block` for nothing. `.lastro-badge` uses `display: flex` and `gap`.

## If those were fixed

Suppose the polyfill bundles were ES5 and the registry listened to `onreadystatechange`. The client would get further and fail later. Each of these needs a feature that no polyfill Lastro ships can provide in IE9.

| Code | What it needs | Why a polyfill does not help |
| --- | --- | --- |
| `probeFeatures` in `client/features.js` | `Intl.DurationFormat`, `Uint8Array.fromBase64`, `Atomics.pause`, then bare reads of `IntersectionObserver`, `WeakRef`, `BigInt` and about 40 more globals. | IE9 has no `Intl`, `Uint8Array` or `Atomics`, so `typeof Intl.DurationFormat` throws a `TypeError` before the bare reads can throw `ReferenceError`. core-js does not provide `Intl`, typed arrays need a native `ArrayBuffer`, and `WeakRef` and `BigInt` cannot be polyfilled at all. |
| `readState` in `client/state.js` | `<template>.content` for the fourth payload copy. | IE9 has no `<template>` element. `.content` is `undefined`, and reading `.textContent` from it throws. |
| `___ChainComponent` in `router` | `history.pushState`. | IE10 and later. core-js polyfills the language and some web APIs, not history. |
| `____Picture1000WordsComponent` in `image` | `fetch`, `Blob` and `URL.createObjectURL`. | core-js does not include `fetch`. IE9 has no `Blob`. |
| `record` in `telemetry` | `fetch` with `keepalive`. | Wrapped in `try`, so it fails quietly. This is the one part of Lastro that handles IE9 correctly. |

Polyfills fill in missing functions. They cannot add syntax, browser events, HTML elements or engine features such as `Proxy`, `WeakRef` and `BigInt`.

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
