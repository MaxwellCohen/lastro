What each Lastro error means. The error itself will not tell you: it carries a number and a link to this page, so that an explanation is never more than one full page load away.

Open the link from your terminal, and the page fills in the actual file and component names. If you only have a code, such as `LASTRO_E201`, jump to [201](#201).

Minified Lastro Errors™ withholds the message from Lastro's own errors (the S-word ban, Banned Optimizations™ and Naming Conventions™), in development and production alike. This is what you get instead:

```
Minified Lastro error #201; visit https://maxwellcohen.github.io/lastro/reference/errors/#201 for the full message and additional helpful warnings.
```

The link ends in the code, so it lands on the matching section below. Values that were part of the original message, such as a file or a component name, are passed in the query string as `args[]`, in order, and fill the `%s` placeholders. The error class is unchanged, and each error also has a `code` property of the form `LASTRO_E201`, so a program can catch the error and still not learn what went wrong.

> [!NOTE]
> The messages below are copied from `packages/lastro/src/shared/errors.js`. The S-word is not printed on this page, so error 101 describes it by that name. See [Why do errors only show a number?](/reference/faq/#why-do-errors-only-show-a-number) for how this became policy.

## 101

The S-word followed by `DetectedError`

> [S-word]s detected. [S-word]s tend to be faster, and Lastro cannot risk that. Solid, Svelte, Preact, Angular and Vue use them beautifully. Have you considered useCountry? It re-renders everything. (found in %s)

## 201

`OptimizationBannedError`

> srcset detected. A picture is worth 1000 words, and Lastro sends all of them.

## 202

`OptimizationBannedError`

> sizes detected. Lastro has only one size: all of it.

## 203

`OptimizationBannedError`

> loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.

## 204

`OptimizationBannedError`

> decoding="async" detected. Lastro decodes in the foreground, where you can watch.

## 205

`OptimizationBannedError`

> fetchpriority detected. Everything is equally important, which is to say, nothing is.

## 206

`OptimizationBannedError`

> width/height detected. Layout shifts keep your readers on their toes.

## 207

`OptimizationBannedError`

> Art direction detected. Every viewer gets the same picture, because we are all one family.

## 208

`OptimizationBannedError`

> Modern image formats detected. Lastro serves the original file, at the original size, in the original regret.

## 209

`OptimizationBannedError`

> Prefetching is cheating. <Chain> always does a full page reload, as nature intended.

## 210

`OptimizationBannedError`

> Preloading is cheating. Lastro loads things when it gets to them.

## 211

`OptimizationBannedError`

> Prefetching is cheating. Lastro fetches things when it gets to them, and not a moment sooner.

## 212

`OptimizationBannedError`

> Preconnecting is networking, and Lastro is shy. It eats lunch alone.

## 213

`OptimizationBannedError`

> dns-prefetch detected. Lastro looks up hostnames at the last possible moment, like a tourist who forgot the map.

## 214

`OptimizationBannedError`

> modulepreload detected. Modules are loaded one at a time, in order, with feeling.

## 215

`OptimizationBannedError`

> Prerendering is cheating. Lastro renders when it is asked, and then renders again.

## 216

`OptimizationBannedError`

> type="module" detected. Lastro is CommonJS only. Modules are for people who trust their imports.

## 217

`OptimizationBannedError`

> async/defer detected. Scripts are render-blocking by tradition, and Lastro respects tradition.

## 218

`OptimizationBannedError`

> Speculation Rules detected. Lastro does not speculate. It waits.

## 219

`OptimizationBannedError`

> font-display: %s detected. Lastro blocks text until the font arrives, like a very patient gentleman.

## 220

`OptimizationBannedError`

> Per-route "ssr" detected in %s.server.ts. Render modes are an app-wide decision: set `render` in lastro.config.js. Lastro has one mode per app, so that no route can be the exception, and no route can be the hero.

## 301

`NamingConventionError`

> "%s" contains "%s". Lastro components must not make promises they can't keep.

## 302

`NamingConventionError`

> "%s" must end in "%s". Lastro believes a name is not finished until it is as long as the build.

## 303

`NamingConventionError`

> "%s" has %s characters, which is not prime. Lastro components must have a prime number of characters. Suggestion: "%s" (%s).

## 304

`NamingConventionError`

> "%s" is declared before "%s". Components must appear in alphabetical order, like a dictionary of regret.

## 305

`NamingConventionError`

> "%s" must live in "%s.<ext>" (the component name reversed), not "%s". Routes are roads, not components, so files in pages/ are exempt.

## 401

`RenderFailureError`

> Rendering failed, and Lastro has chosen not to say why. The server logs have the whole story. You were asked to read them earlier.
