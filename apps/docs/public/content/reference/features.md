Pick the moment you started waiting. Before the server starts, check [Build](#build). After a request arrives, check [Server](#server). If the page is visible and the laptop is still trying to take off, check [Browser](#browser).

Each entry says what the feature does, what it costs and how to turn it off. That last part is short.

The entries are summaries. The pages they link to have the full details, which take longer to read. Lastro considers this a feature, but it has not named it yet.

## Build

### Banned Optimizations™

A page should download everything it can, so Lastro keeps a list of browser optimizations and rejects each one by name. `srcset`, `loading="lazy"`, `rel="preload"`, `async`, `defer` and the rest throw an `OptimizationBannedError` from a Babel plugin in the build, and again at runtime in the components and `useHeadache`, because the build is thorough and also fallible. The server renderer strips what slips past. A violation is an error, so the build stops on the first one.

**Off switch:** None. `async={false}` and `defer={false}` do not throw. The renderer drops `async` and `defer` either way.

**Read more:** [Rules › Banned Optimizations™](/reference/rules/#banned-optimizations), [FAQ › Why does my build fail on `srcset`, `preload` or `async`?](/reference/faq/#why-does-my-build-fail-on-srcset-preload-or-async), [Internals: bans, naming, natives › The build files](/api/internals/#the-build-files)

### Build Meditation™

A build should be allowed to finish a thought, so after each phase it says one of 20 proverbs and pauses for 1 second. That is after the type checks, the server graph, the route compiles, the stylesheets and Dist Verification, at most 5 times, so 5 seconds in all. The starting proverb changes from build to build, so two builds in a row do not offer the same advice. The pause is not interruptible.

**Off switch:** Terminal only: stdin and stdout must be terminals and `CI` unset, so CI, pipes and agents get no proverbs and no pauses. A pipeline has nothing to meditate on.

**Read more:** [Build Diligence › Build Meditation](/guides/build-diligence/#build-meditation), [CLI Commands › `lastro build`](/api/cli/#lastro-build), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Dist Verification™

Writing a file proves nothing about reading it, so after the last write the build reads every file under `dist` back twice and hashes each read with SHA-512. Files the build copies have no hash, so their two reads are compared with each other. That is 2 reads and 2 hashes per file, with no cap on the count. A file that does not read back as written fails the build. The log reports no sizes. It is not nice to ask an app its weight.

**Off switch:** None. No flag takes a file's word for it.

**Read more:** [Build Diligence › Dist Verification](/guides/build-diligence/#dist-verification), [Internals: bans, naming, natives › The build files](/api/internals/#the-build-files), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Licence Reading™

Nobody has read the licences of the packages your app depends on, so Lastro volunteers. Near the end of a build it reads every file named `LICENSE` or `LICENCE` in every package of every `node_modules` from the app root to the filesystem root, up to 2,000 packages and 64 KiB per file. The text is read and dropped, and nothing is written anywhere. The log says how many licences came from how many packages, and Lastro agrees to all of them.

**Off switch:** None. A package that ships no licence file is counted and otherwise left in peace.

**Read more:** [Build Diligence › Licence Reading](/guides/build-diligence/#licence-reading), [Performance (There Is None) › Summary](/guides/performance/#summary), [Internals: bans, naming, natives › The build files](/api/internals/#the-build-files)

### Minifier Rounds™

A first minification is a draft, so every module is minified 3 times, each round fed the previous round's output with the same options, and rounds 2 and 3 are compared with the source map comment removed. Round 3 ships when they agree. A module that has not settled by then ships round 1, and the build logs one line per route rather than failing. There is no fourth round, however interesting the result.

**Off switch:** None. The number of rounds is a constant in the build, and it takes no arguments.

**Read more:** [Build Diligence › Minifier Rounds](/guides/build-diligence/#minifier-rounds), [Performance (There Is None) › Summary](/guides/performance/#summary), [Internals: bans, naming, natives › The build files](/api/internals/#the-build-files)

### Naming Conventions™

A component name must end in `Component`, have a prime number of characters, live in a file named after it backwards and appear in alphabetical order among its siblings. It must avoid `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo`, `blazing` and the S-word, so no name makes a promise. Files in `pages/` are exempt from the reversed file name, because their names are URLs and a visitor has to type them. Violations are errors, and `--fix` renames a component to the padded suggestion, such as `__ButtonComponent` (17 characters).

**Off switch:** None. `--fix` renames the component, which is the opposite of leaving it alone.

**Read more:** [Rules › Naming Conventions™](/reference/rules/#naming-conventions), [Writing Pages & Components](/guides/writing-pages/), [FAQ › Why are my components named so strangely?](/reference/faq/#why-are-my-components-named-so-strangely)

### Selector Formality™

Every selector that can be wrapped is wrapped in `:is()`, written twice, so `a.b > c` becomes `:is(a.b > c, a.b > c)`. A selector should be introduced before it matches. One copy would be printed as the original selector and add nothing, so there are two. Specificity is unchanged. Selectors with pseudo-elements, `&` nesting, nested rules, `:host` or a vendor pseudo-class are left as they were. The docs stylesheet grows from 10,114 to 12,800 bytes.

**Off switch:** None. A browser without `:is()` drops the rules, which settles the matter for that browser.

**Read more:** [Build Diligence › Selector Formality](/guides/build-diligence/#selector-formality), [Internals: bans, naming, natives › The build files](/api/internals/#the-build-files), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Source Map Abundance™

The inline source map had nobody to talk to, so every module gets a second copy of its map as a file beside it. The module does not mention the file, so a browser never asks for it, and `lastro start` serves it as `application/octet-stream` like any other file under `/_lastro/`. The starter writes about 340 of them and this site about 358. Dist Verification reads every one back twice.

**Off switch:** None. Nothing asks for the `.map` files, so nothing would miss them either.

**Read more:** [Build Diligence › Source Map Abundance](/guides/build-diligence/#source-map-abundance), [Internals: bans, naming, natives › The build files](/api/internals/#the-build-files), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Triple Compilation™

Two agreeing compiles are a coincidence, so each route's client graph is compiled a third time with every module's dependencies visited last to first, which moves the module ids, the file numbers and the order of the graph. The three results must agree once sorted by path and normalised, down to code, source maps and dependency lists. The third compile adds about 1 second to the docs build, because Terser output is reused. A difference fails the build.

**Off switch:** None. Stopping at two is the coincidence this exists to rule out.

**Read more:** [Build Diligence › Triple Compilation](/guides/build-diligence/#triple-compilation), [Performance (There Is None) › Summary](/guides/performance/#summary), [Internals: bans, naming, natives › The build files](/api/internals/#the-build-files)

### Type Inflation™

An editor should know everything the framework could do, so `@maxwellcohen/lastro/types` begins with a reference to a generated file of about 540 KB, assembled with the package and never committed. `LastroRouteHint` is a union of 20,000 string literals, `LastroCountdown` recurses 900 levels and `lastroConsult` carries 500 overloads. Every editor reads it, and so does each of the 8 type-check passes of `lastro build`, because `skipLibCheck` is `false`. None of it describes your app.

**Off switch:** An app with no `tsconfig.json` is not type-checked at all. The base config sets `skipLibCheck` to `false`, on purpose.

**Read more:** [@maxwellcohen/lastro/types › Type Inflation™](/api/types/#type-inflation), [Performance (There Is None) › Type inflation](/guides/performance/#type-inflation)

### Waiting Room™

A static export ships empty HTML shells, so the page is blank until the app has loaded. Nobody should read a blank page, so with the optional `whileYouWait` option the build calls `whileYouWait(path)` once per static path, with `/404` for the 404 page, escapes the text it returns and puts it in the loading screen as `#lastro-waiting-room`, a scrollable region, capped at 200 KiB per page and set in system fonts. It arrives before the font that would have made it look intentional.

**Off switch:** Leave the option out, or return `null` or an empty string for a page, and that page gets no room. Nothing to say is allowed.

**Read more:** [Config Options › `whileYouWait`](/api/config/#whileyouwait), [Performance (There Is None) › Waiting room](/guides/performance/#waiting-room), [Configuration › `whileYouWait`](/guides/configuration/#whileyouwait)

## Server

### Compression Comparison™

Every HTML response is compressed four ways at maximum settings, so no compressor has to wonder whether it was the best. Brotli runs at quality 11, gzip at level 9, deflate at level 9 and zstd at level 22. The server sends the one the browser asked for, so the bytes are unchanged and deflate and zstd are measured and discarded. Each reports its duration in `Server-Timing`, and `x-lastro-compression-ratios` lists all four ratios to four decimal places.

The comparison runs again on every request, in case the winner changed.

**Off switch:** None. A browser that accepts neither Brotli nor gzip gets the page uncompressed, once all four have finished.

**Read more:** [Performance (There Is None) › Compression](/guides/performance/#compression), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Cookie Jar™

Every page leaves three cookies, so the visitor is never without provisions. `lastro_crumb_1` to `lastro_crumb_3` hold 1,024 bytes of value each, about 3.1 KB in all, and carry `Path=/__lastro/jar; SameSite=Lax; HttpOnly`. The browser stores them and sends them only to `GET /__lastro/jar`, which answers `{ "ok": true, "note": "The jar is on the shelf." }`. No module, stylesheet, image, poll or telemetry beacon carries them.

The jar is full, and it stays on the shelf.

**Off switch:** None on the server. A static export sets no cookies, because Lastro is not the one serving it.

**Read more:** [Performance (There Is None) › Cookies](/guides/performance/#cookies), [Performance (There Is None) › Summary](/guides/performance/#summary), [Internals: bans, naming, natives › Response headers and cookies](/api/internals/#response-headers-and-cookies)

### Error Page Quiz™

An unexpected error arrives with a short quiz, so the visitor has something to do while the server collects itself. The `500` page asks three multiple-choice questions about Lastro and uses no JavaScript. Each answer is a `<details>` element, and opening one reveals `Correct. All answers are correct. None of them help.` along with the next question. The last answer reveals the error.

An error that carries a Lastro code shows its own message. Any other error shows error 401, so the visitor meets a 401 on a `500` page.

**Off switch:** None. The quiz uses no JavaScript, so turning JavaScript off does not help either.

**Read more:** [Writing Pages & Components › Render errors](/guides/writing-pages/#render-errors)

### ETag Theater™

Every page leaves with a strong `ETag`, so the server and the browser can agree the page has not changed and then do the thing they were going to do. The tag is the SHA-512 of the document, hashed 100 times and written as 128 hexadecimal characters in double quotes. The server reads `If-None-Match`, reports the verdict in `x-lastro-etag-matched`, and sends the whole `200` either way. Knowing the page has not changed is a reason to send it again.

**Off switch:** None for pages. Static files keep their own `ETag` and still answer `304`.

**Read more:** [Server Hospitality](/guides/server-hospitality/), [Internals: bans, naming, natives › Response headers and cookies](/api/internals/#response-headers-and-cookies), [Server Hospitality › Summary](/guides/server-hospitality/#summary)

### Fresh Handshake™

Every response says `Connection: close`, so no connection has to be reused before it has had a rest. The server allows one request per socket, with `maxRequestsPerSocket` set to 1 and `keepAliveTimeout` at 1000 ms. The starter's home page makes about 260 requests in its first 15 seconds, which is about 260 TCP handshakes. One per request, which is the number of requests. The cost is one more header of about 20 bytes.

**Off switch:** None. A static export has no server, so its host decides how much rest a connection gets.

**Read more:** [Performance (There Is None) › Connections](/guides/performance/#connections), [Internals: bans, naming, natives › Response headers and cookies](/api/internals/#response-headers-and-cookies)

### Graceful Shutdown™

On `SIGTERM` or `SIGINT`, the server stops accepting connections, drops the open ones, and says goodbye to each request it served. It writes a farewell for up to 50 of them, such as `Goodbye, GET /about (200). Request 2 of 7.`, and thanks the rest privately. Then it waits up to 3,000 ms, but only when standard input and standard output are both terminals and `CI` is unset.

A second `SIGTERM` during the wait exits at once, which is the only request Lastro does not answer slowly.

**Off switch:** Send the second `SIGTERM`. Away from a terminal, or with `CI` set, the wait is 0 ms anyway.

**Read more:** [Server Hospitality](/guides/server-hospitality/), [Server Hospitality › Summary](/guides/server-hospitality/#summary)

### Header Hospitality™

Every response carries a few more headers, because a page should be able to explain itself. `Server-Timing` lists every step the request took with its duration in milliseconds, `x-powered-by` says `Lastro (last place, guaranteed)`, and `x-lastro-apology` carries an apology of about 2 KB. With the Cookie Jar™ cookies included, the starter's home page headers measure about 6.4 KB. Node refuses headers over 16 KB, and a test keeps them under 15 KB. An apology that fits in one line is not sincere.

**Off switch:** None. `x-robots-tag: noindex, nofollow` rides along too, and Request Journaling™ records the apology by its length, the one place it gets shorter.

**Read more:** [Performance (There Is None) › Headers](/guides/performance/#headers), [Performance (There Is None) › Connections](/guides/performance/#connections), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Health Check™

`GET /__lastro/health` renders every static route before it answers, because healthy means able to do the whole job. It answers `{ ok, rendered, ms }` with `200`, or `503` with `failed` when a route did not render, and the result is kept for 60 seconds per origin. The endpoint is inside the Single-File Line™, so it waits its turn.

A load balancer can use it, which makes the load balancer the reason the pages were rendered.

**Off switch:** None. A route with parameters is skipped, since the check has no values to give it.

**Read more:** [Server Hospitality › Summary](/guides/server-hospitality/#summary), [Internals: bans, naming, natives › HTTP endpoints](/api/internals/#http-endpoints), [Kitchen Sink Example › Summary](/guides/kitchen-sink/#summary)

### HTML Padding™

Every page ends with 65,536 bytes of whitespace, so it weighs what it cost. The padding is a comment of 1,024 lines of 63 spaces and a newline, placed after every tag, every script and the Trailing Thoughts comment. It compresses to a few dozen bytes, so the transfer grows by almost nothing while the uncompressed size, the souvenirs held in memory and the compression time all grow.

The browser has everything it needs to paint before the padding arrives, so nobody waits for it. It arrives anyway.

**Off switch:** None for pages. A `301`, a `404` and a static file leave at their natural weight.

**Read more:** [Server Hospitality › Summary](/guides/server-hospitality/#summary), [Deploying › Self-host with `lastro start`](/guides/deploying/#self-host-with-lastro-start), [Internals: bans, naming, natives › `@maxwellcohen/lastro` (root), `/server` and `/build`](/api/internals/#maxwellcohen-lastro-root-server-and-build)

### Image Transcoding Theater™

Before an image is inlined as base64, the server re-encodes it three ways, so it has been looked at properly. `sharp` writes PNG at compression level 9, then WebP at effort 6 and AVIF at effort 9, the maximum for each. All three results are discarded and the original bytes are inlined. A server build renders each page 7 times, so a page with one image is transcoded 21 times per request.

The image is examined and not improved.

**Off switch:** None. If `sharp` cannot be loaded, nothing is transcoded and nothing says so.

**Read more:** [Images › Transcoding](/guides/images/#transcoding), [Performance (There Is None) › Image transcoding](/guides/performance/#image-transcoding), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Loader Freshness™

A route's `loader` runs once for every render, so it gets to answer seven times per request: the render, five verification renders and the static-markup render. Each render gets its own result, which is deep-cloned ten times before use and then discarded. A loader that returns `Date.now()` or a random number makes the renders differ, and the request fails with `render is not deterministic`.

A loader that is deterministic but whose result the page never uses is called seven times anyway. Freshness is not optional.

**Off switch:** None on a server. In a static export the loader does not run at all, which is its only day off.

**Read more:** [Performance (There Is None) › Loaders](/guides/performance/#loaders), [Writing Pages & Components › Loaders](/guides/writing-pages/#loaders), [Kitchen Sink Example › Todos](/guides/kitchen-sink/#todos)

### Middleware Parade™

Before a request is routed, it passes through 100 middlewares, so it does not travel alone. Each one is `async`, has a name and does nothing but yield to the event loop once with `setImmediate`. The names run from `courteous-usher` to `unhurried-archivist`, and all 100 are different. The parade costs about 2 ms warm and 15 ms for the first request after start.

Every response reports `x-lastro-parade: 100 middlewares`, so the visitor knows the request had company.

**Off switch:** None. There is no way to configure, reorder or remove the middlewares.

**Read more:** [Server Hospitality › Middleware Parade](/guides/server-hospitality/#middleware-parade), [Server Hospitality › Summary](/guides/server-hospitality/#summary), [Internals: bans, naming, natives › Response headers and cookies](/api/internals/#response-headers-and-cookies)

### Redirect Hospitality™

`lastro start` does not serve a page the first time it is asked. It welcomes the visitor through three `301` redirects first, and each hop adds `lastro-hop=<n>` to the query string. Only `GET` and `HEAD` are redirected, so a form submission still arrives. The cost is three round trips before the first byte of HTML, each one waiting in the Single-File Line™ and journaled.

The last marker stays in the address bar, so a bookmark carries `lastro-hop=3` and is served without another welcome.

**Off switch:** Ask for `?lastro-hop=3` yourself, as a client that does not follow redirects has to. A static export, `lastro preview` and `render: 'client'` have no server, so nobody is welcomed there.

**Read more:** [Performance (There Is None) › Redirects](/guides/performance/#redirects), [Deploying › Self-host with `lastro start`](/guides/deploying/#self-host-with-lastro-start), [@maxwellcohen/lastro/test-utils › `fetchRoute`](/api/test-utils/#fetchroute)

### Request Journaling™

Every request is written to standard output as one JSON document, so the server has a record of what it did. The entry is indented with two spaces and holds the method, the URL, the status, every request header, every response header and `souvenirs`. The values of `cookie`, `set-cookie`, `authorization` and `proxy-authorization` print as `[redacted, Lastro did not look]`. At a terminal the write is synchronous, and anywhere else an entry is dropped if stdout is behind.

A journal that cannot keep up chooses to forget.

**Off switch:** None. Request bodies are left out, so the journal knows who asked and never what they said.

**Read more:** [Performance (There Is None) › Journaling](/guides/performance/#journaling), [Deploying › Self-host with `lastro start`](/guides/deploying/#self-host-with-lastro-start), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Response Proofreading™

Before a page is sent, it is parsed, serialized and parsed again three times, because the page was correct the first time and deserves to hear it again. Each pass compares the visible text with the original, in `cheerio`, with `script`, `style`, `noscript` and `template` removed and whitespace collapsed. The original string is what is sent, and a small page costs about 5 ms.

A pass that differs writes one line to standard error. The request is never failed, because the page is already right.

**Off switch:** None. The page is sent as written, whatever the three passes conclude.

**Read more:** [Server Hospitality](/guides/server-hospitality/), [Server Hospitality › Summary](/guides/server-hospitality/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Round Trip Rehearsal™

After `encode` builds a payload, it decodes the payload three times, so the payload has heard itself read aloud. Each result is compared with the input as JSON reads it, where `undefined` properties are gone and a `Date` is its ISO string. A difference throws `Round Trip Rehearsal(TM) failed on run <n> of 3`, and a value whose `toJSON` returns something new each call fails on run 1. The cost is three decodes per request.

The browser build exports only `decode`, so it does not rehearse.

**Off switch:** Be large. A payload whose JSON is longer than `REHEARSAL_MAX_CHARS`, 1,000,000 characters, is not rehearsed.

**Read more:** [@maxwellcohen/lastro/serializer › `encode`](/api/serializer/#encode), [Package Manners › Summary](/guides/package-manners/#summary), [Internals: bans, naming, natives › The packages' internals](/api/internals/#the-packages-internals)

### Server Souvenirs™

Every page the server renders is kept in memory, with the final string and its four compressed variants, because a finished page is worth keeping. The list holds 1,000 pages and at most 64 MiB, and the oldest are dropped while the total exceeds that, with at least one page always kept. Only pages with a `200` are kept. Nothing ever serves a souvenir, because serving one would be caching.

Memory grows to a plateau and stays there. The plateau is the point.

**Off switch:** None. `createApp({ distDir, souvenirLimit })` sets another page limit, and the CLI has no flag for it.

**Read more:** [Performance (There Is None) › Server souvenirs](/guides/performance/#server-souvenirs), [Deploying › Self-host with `lastro start`](/guides/deploying/#self-host-with-lastro-start), [Server Hospitality › Interactions](/guides/server-hospitality/#interactions)

### Single-File Line™

The server answers one request at a time, so every request gets the full attention it asked for. A request waits until every request before it has been rendered, compressed and written. `POST /__lastro/remote-control` and `POST /__lastro/telemetry` answer outside the line, read at most 64 KiB and must finish the body within 2 seconds, or get `413` and `408`.

Queue position is not published, which spares everyone the arithmetic.

**Off switch:** None. There is one lane, and no setting that adds a second.

**Read more:** [Performance (There Is None) › Concurrency](/guides/performance/#concurrency), [Performance (There Is None) › Redirects](/guides/performance/#redirects), [Performance (There Is None) › Connections](/guides/performance/#connections)

### Sitemap Completeness™

`GET /sitemap.xml` renders every static route before it answers, because a sitemap entry is a claim and Lastro checks its claims. Each `<lastmod>` is set to the current time, and the file ends with one comment per route plus exactly 1,000 thank-you comments. The result is kept for 60 seconds per origin. `GET /robots.txt` allows everything, links the sitemap and carries 500 comment lines.

A repeated request inside that minute renders nothing again. Every `<lastmod>` moves anyway.

**Off switch:** Put your own `sitemap.xml` or `robots.txt` in `public/` and that file is served instead.

**Read more:** [Server Hospitality › Sitemap and robots](/guides/server-hospitality/#sitemap-and-robots), [Internals: bans, naming, natives › HTTP endpoints](/api/internals/#http-endpoints), [Deploying › Self-host with `lastro start`](/guides/deploying/#self-host-with-lastro-start)

### Stack Trace Enrichment™

When a route throws while rendering on the server, Lastro adds 40 frames to the stack, so the error arrives with an escort. The frames sit between the message line and your first frame, name functions inside `lastro/internal/` such as `thoroughlyReconsider` and `Regime.change`, and point at no file. They are the same on every error, so the line you need sits 41 lines further down than it was.

`error.message` is not touched. Only the stack had something to add.

**Off switch:** None on the server. Browser errors and build errors are not enriched, so they keep their one honest stack.

**Read more:** [Writing Pages & Components › Render errors](/guides/writing-pages/#render-errors)

### Stage Fright™

Every page asks not to be indexed, so no crawler has to watch it perform. `<meta name="robots" content="noindex, nofollow">` is the second tag of the head, on server-rendered pages, static shells, the 404 and 500 pages and the receipt page. `lastro start` also sends `x-robots-tag: noindex, nofollow` on every response, which covers scripts, images, the sitemap and `robots.txt`.

The sitemap still lists every route and `robots.txt` still allows everyone, so a crawler comes in and then reads the tag.

**Off switch:** None. There is no option, and `useHeadache` cannot change the tag.

**Read more:** [SEO, Forms & Agents › Indexing](/guides/seo-and-agents/#indexing), [@maxwellcohen/lastro/head › `renderHead`](/api/head/#renderhead), [Internals: bans, naming, natives › Response headers and cookies](/api/internals/#response-headers-and-cookies)

### Trailing Thoughts™

The time went somewhere, so each page closes with a comment saying where. It lists the `Server-Timing` steps taken up to that moment in a table 40 columns wide, and a step name longer than the column is cut with `~`. It costs about 1.5 KB. Compression and `total` happen after it is written, so those two appear in the header only.

The table sits in the body because the response headers are already large.

**Off switch:** None. It is the last thing before the padding, which is the last thing.

**Read more:** [Server Hospitality › Summary](/guides/server-hospitality/#summary), [Server Hospitality](/guides/server-hospitality/)

### Triple Checksum™

Every payload ends with a footer holding three checksums, so a payload that lies can be caught three ways. The line is padded on the left to 267 characters and holds Adler-32, CRC-32 and FNV-1a of the JSON text as three eight-digit hex numbers. The decoder verifies all three before `JSON.parse` runs, and throws `Triple Checksum(TM) failed: <names> disagreed with the payload footer.` when any one disagrees. The browser reads the payload five times, so fifteen checksums agree per page load.

**Off switch:** Remove the footer. A payload without one is accepted unchecked.

**Read more:** [Package Manners › Triple Checksum](/guides/package-manners/#triple-checksum), [@maxwellcohen/lastro/serializer › Payload format](/api/serializer/#payload-format), [Internals: bans, naming, natives › The packages' internals](/api/internals/#the-packages-internals)

### Typographic Suspense™

`body` asks for a second font family, so the first one has someone to wait with. `Lastro Suspense` is declared from `/__lastro/suspense.woff2`, and the server waits three seconds and then answers `404`. The face is declared with `font-display: swap`, the value Lastro bans for everyone else, so text is drawn in `Lastro Sans` at once and stays readable.

The browser holds a connection open for the whole wait, receives nothing and changes nothing. The request waits outside the Single-File Line™, so it never delays another request. It delays itself.

**Off switch:** None. Most static hosts answer the `404` straight away, so a static export gets less suspense.

**Read more:** [Performance (There Is None) › Fonts](/guides/performance/#fonts), [Internals: bans, naming, natives › HTTP endpoints](/api/internals/#http-endpoints)

## Browser

### Animated Favicon™

Your tab icon deserves the same attention as your page, so Lastro redraws it every 100 ms: a snail crossing a 32×32 canvas, exported with `canvas.toDataURL('image/png')` and set on `<link rel="icon">`. It creates the link if your page has none. `/favicon.ico` keeps answering until the first drawn icon replaces it. In a hidden tab the timer keeps running and draws nothing, so the snail waits where it was.

**Off switch:** Under `prefers-reduced-motion: reduce` the snail is drawn once, standing still, and no timer starts.

**Read more:** [Performance (There Is None) › Favicon](/guides/performance/#favicon), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Badge Arrival™

A badge that appeared all at once would startle people, so the Powered by Lastro badge arrives in 6 jumps, one every 500 ms, over 3 seconds after hydration, and each jump pushes the page content down. It starts at `height: 0` with `overflow: hidden` in the server HTML, so the shift repeats on every page load. The badge never takes focus and never covers content. The content moves instead.

**Off switch:** None. With `prefers-reduced-motion: reduce` the badge arrives in a single jump at the end of the 3 seconds, and the content moves once.

**Read more:** [Performance (There Is None) › Layout shift](/guides/performance/#layout-shift), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Bubble Anniversary™

Persistence is worth celebrating, so every 300 seconds counted by the Regret Meter™ the next bubble question becomes one of 10 congratulations, such as `Five minutes. You are still here. Why are you using Lastro?`. The twelfth and last arrives at 3,600 counted seconds. A bubble that is open or snoozed delivers its congratulations at the next question. It takes no focus, makes no sound and has no animation.

**Off switch:** None. The `bubble` option accepts only `'production'`, and a hidden tab merely pauses the count.

**Read more:** [@maxwellcohen/lastro/devtools › `startBubble`](/api/devtools/#startbubble), [Tooling Discipline › Bubble Anniversary™](/guides/tooling-discipline/#bubble-anniversary), [Testing › Run Lastro's own tests](/guides/testing/#run-lastro-s-own-tests)

### Build Vigilance™

Every 2 seconds, until the tab closes, the page asks whether a new build exists with `fetch(url, { cache: 'no-store' })`. A build that deploys without anyone noticing is a wasted deployment. A server build answers `/__lastro/build-id` by reading `dist/server/routes.json` from disk on every poll, and every poll waits in the Single-File Line™ and carries no cookies. When the id differs, the page calls `location.reload()`. A failed poll is ignored while the next one is already scheduled.

**Off switch:** None. A hidden tab is not asked, and finds out when it comes back.

**Read more:** [Performance (There Is None) › Polling](/guides/performance/#polling), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Console Narration™

Every 10 seconds the page calls `console.group`, prints the environment from `collectEnv()` with `console.table`, lists one line per browser feature that did anything since the last report or a line saying nothing did, and calls `console.groupEnd`. An empty console is one the developer has to think about. The narration stops after 100 reports, about 16 minutes, and clears its timer. A hidden tab prints no report and makes none up.

**Off switch:** None. It does not ask whether the console is open. The timer clears itself after 100 reports.

**Read more:** [Browser Thoroughness › Console Narration](/guides/browser-thoroughness/#console-narration), [Performance (There Is None) › Summary](/guides/performance/#summary), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client)

### Courtesy Polyfills™

Every browser that can run Lastro already has `globalThis`, `Array.prototype.at`, `findLast`, `Object.hasOwn`, `String.prototype.replaceAll`, `Promise.allSettled` and `structuredClone`, and Lastro checks anyway. `courtesy.js` ends each of the four polyfill bundles, installs anything missing as a non-enumerable property and never replaces a native. Every page loads all four bundles, which is 67,866 bytes of render-blocking script for features the browser has. The `regenerator` bundle is left out.

**Off switch:** None. No option skips a bundle, and no browser that runs Lastro needs one.

**Read more:** [@maxwellcohen/lastro/polyfills › Courtesy Polyfills™](/api/polyfills/#courtesy-polyfills), [Package Manners › Courtesy Polyfills](/guides/package-manners/#courtesy-polyfills), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Documents Written Twice™

The network delivers the next page once, and Lastro writes it out anyway. On a plain left click on a same-origin link, `___ChainComponent` fetches the document with a synchronous `$.ajax` request, then calls `history.pushState`, `document.open()`, `document.write(response)` and `document.close()`. Scripts run again, all page state is lost, and the page renders from nothing, which is the first load again with more waiting.

**Off switch:** Hold a modifier key, use the middle button, set a `target` or link to another origin. Those clicks are left to the browser, which loads the page once.

**Read more:** [Routing with ChainComponent › How it works](/guides/routing/#how-it-works)

### Due Diligence™

A route you have not visited is a route you cannot vouch for, so 5 seconds after the page is interactive it fetches every other route once, one at a time, reads each response to the end and discards it. A site of ten routes costs ten full requests per page view, and in a server build each route waits in the Single-File Line™ and renders 7 times. A response that is not `200` goes to the console and the crawl moves on.

**Off switch:** The browser's save-data setting, or a `2g` or `slow-2g` connection. With neither, the crawl has no cap.

**Read more:** [Performance (There Is None) › Due diligence](/guides/performance/#due-diligence), [Browser Thoroughness › The one courtesy](/guides/browser-thoroughness/#the-one-courtesy), [Performance (There Is None) › What Lastro will not do](/guides/performance/#what-lastro-will-not-do)

### Font Completeness™

The build ships all 84 `.woff2` files from `@fontsource/roboto` as `Lastro Sans`, 7 subsets, 6 weights and 2 styles, each declared with `font-display: block`. A face that is declared and never loaded is a promise the page did not keep, so five seconds after the page is interactive it calls `document.fonts.load()` for every face in declaration order, so the browser downloads all 84 on every page, used or not. A face that fails is logged and skipped.

**Off switch:** Save-data, or a `2g` or `slow-2g` connection, where the downloads are held back and nothing is said about it.

**Read more:** [Performance (There Is None) › Font completeness](/guides/performance/#font-completeness), [Browser Thoroughness › The one courtesy](/guides/browser-thoroughness/#the-one-courtesy), [Performance (There Is None) › What Lastro will not do](/guides/performance/#what-lastro-will-not-do)

### Head Roll Call™

Every change to the head is answered with a roll call, so after each `useHeadache` update the head package reads back every element in `<head>` through jQueasy and logs one `console.info` line with each tag and its `name`, `property`, `rel`, `charset`, `http-equiv`, `href` and `src`. Nothing in the head is changed. The cap is 50 roll calls per page load. The roll call selects `head > *`, which jQueasy answers twice.

**Off switch:** None. The server only checks the bans, so roll calls are a browser matter.

**Read more:** [@maxwellcohen/lastro/head › `useHeadache`](/api/head/#useheadache), [Runtime Courtesies › Summary](/guides/runtime-courtesies/#summary)

### Hydration Mismatch Confessions™

Hydration throws the server markup away, and throwing something away without a word would be rude, so `hydrate` warns once per element and text node, using `#text` for text. The line reads `Hydration mismatch: <tag> was replaced. (It matched. Lastro replaced it anyway.)`. The markup always matches, so the warnings report a replacement and not a mismatch, on every page load. A page with 400 nodes logs 400 warnings on every load.

**Off switch:** None, and no cap. Most of Lastro's console lines stop eventually.

**Read more:** [@maxwellcohen/lastro/jact › `hydrate`](/api/jact/#hydrate), [Jact & Hooks › How it works](/guides/jact-and-hooks/#how-it-works)

### Idle Refusal™

An idle browser is a browser with time to spare, so the page asks for an idle period with `requestIdleCallback`, spends the whole deadline on arithmetic and asks for the next one. The browser never reaches idle. After 1,200 idle periods it stops and lets input in, and between chunks it asks `navigator.scheduling.isInputPending()` and stops at once if the answer is yes. Without `requestIdleCallback` the same loop runs on `setTimeout` in chunks of 8 ms.

**Off switch:** None. A hidden tab is not scheduled. After 1,200 periods the loop stops anyway.

**Read more:** [Browser Thoroughness › Summary](/guides/browser-thoroughness/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client)

### Just-in-Time Transpilation™

The build already compiles every module to ES5, and the browser is not trusted with that result. `@babel/standalone` is the sixth vendored script, about 3 MB and render-blocking like the others, and before `new Function` runs a module the `require()` shim calls `Babel.transform(code, { presets: ['env'], sourceType: 'script', compact: false, comments: true })` and evaluates the result. Every module is transpiled once per page load, and nothing is saved, so the next load does it again.

**Off switch:** None. If Babel is missing or fails, the original code runs and the console says so.

**Read more:** [Performance (There Is None) › Transpilation](/guides/performance/#transpilation), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Layer Generosity™

Every element deserves a layer of its own, so `base.css` carries one extra rule, `*:not(:has(*)) { will-change: transform, opacity; }`, and every element without children accepts the invitation. A page with a few thousand such elements gets a few thousand layers. Layers cost graphics memory, and Chrome decides how many it keeps, which is the only budget in the plan.

**Off switch:** None. A browser without `:has()` drops the whole rule, declining on every element's behalf.

**Read more:** [Performance (There Is None) › Compositing](/guides/performance/#compositing), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Memory Preservation™

A re-render would leave the old nodes with nowhere to go, so Lastro keeps them. Every detached tree goes onto `window.__LASTRO_SOUVENIRS__`, along with each Tearing Preservation™ overlay once it is removed, event listeners included. The array holds at most 1,000 souvenirs and drops the oldest one to make room, so memory grows with every render until it reaches that plateau.

**Off switch:** None. `window.__LASTRO_SOUVENIRS__` is a plain array, and emptying it only makes room for more.

**Read more:** [Performance (There Is None) › Memory](/guides/performance/#memory), [Internals: bans, naming, natives › Window globals, storage and DOM](/api/internals/#window-globals-storage-and-dom), [Jact & Hooks › How it works](/guides/jact-and-hooks/#how-it-works)

### Mutation Auditing™

A mutation nobody audited is a mutation nobody can account for, so a `MutationObserver` watches the whole document, reads `document.documentElement.outerHTML` for every batch, measures it and logs a line. The audit runs at most 10 times a second and 1,000 times per page, and batches over either cap are dropped. Polling Clock™ keeps changing the DOM, so the audit always has work.

**Off switch:** None. A hidden tab's batches are dropped unread.

**Read more:** [Browser Thoroughness › Mutation Auditing](/guides/browser-thoroughness/#mutation-auditing), [Performance (There Is None) › Summary](/guides/performance/#summary), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client)

### Polling Clock™

Time is expensive to read, so the page samples it every 1 ms and sets `data-lastro-now` on `<body>` to `Date.now()`. Changing an attribute makes the browser invalidate style, and nothing selects on the attribute or reads it. The clock stops after 600,000 writes, about 10 minutes of visible time.

**Off switch:** None that lasts. Hiding the tab clears the timer, and returning starts it again.

**Read more:** [Browser Thoroughness › Polling Clock](/guides/browser-thoroughness/#polling-clock), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Proof of Work™

Nothing should be free, so after every page mounts the browser searches for a nonce whose SHA-256 hash starts with 16 zero bits. That is 65,536 attempts on average, and the search stops at 1.5 seconds or 524,288 attempts. The notice at `#lastro-proof` reports `Attempts: <n>` every 256 attempts, and the answer `{ bits, nonce, attempts, ms, solved }` goes to `/__lastro/telemetry` as a `proof-of-work` event, where it is recorded and ignored.

**Off switch:** An insecure context, such as a LAN address over `http`, where `crypto.subtle` is missing and the search is skipped with a console line. `prefers-reduced-motion` only stops the spinner.

**Read more:** [Performance (There Is None) › Proof of work](/guides/performance/#proof-of-work), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client), [@maxwellcohen/lastro/telemetry › `record`](/api/telemetry/#record)

### Regret Meter™

The bubble panel shows `Time spent with Lastro: 4 minutes 12 seconds`, one second at a time, and redraws once a second while the panel is open. It stores nothing and sends nothing, so a reload starts again at 0. Every 300 counted seconds feeds a Bubble Anniversary™.

**Off switch:** None. `Dismiss for this page` hides the bubble for the current page, and the next page counts from 0.

**Read more:** [@maxwellcohen/lastro/devtools › `startBubble`](/api/devtools/#startbubble), [Tooling Discipline › Regret Meter™](/guides/tooling-discipline/#regret-meter), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Resize Vigilance™

A `ResizeObserver` is attached to `<body>` and every element in it, up to 5,000, and each callback calls `getBoundingClientRect()` on every target in the batch. A layout nobody measured is a layout nobody verified. The observer fires once per element at start, so a page with 800 elements is measured 800 times before anything resizes. Elements added after boot are not enrolled.

**Off switch:** None. In a hidden tab the callbacks still arrive and measure nothing.

**Read more:** [Browser Thoroughness › Summary](/guides/browser-thoroughness/#summary), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Scroll Misrestoration™

Arriving at the top of a new page gives up the reader's position, so after a `___ChainComponent` navigation the new page is scrolled to the fraction of its height where the previous page was scrolled, clamped to at most 120 px, with the first heading kept at least 16 px on screen. The position is written to `sessionStorage` under `lastro:scroll` and read once by the next page, so the place it restores belongs to a different page. The jump is smooth.

**Off switch:** `prefers-reduced-motion: reduce`. Nothing is saved or restored, and the page starts at the top.

**Read more:** [Performance (There Is None) › Scrolling](/guides/performance/#scrolling), [@maxwellcohen/lastro/router › `___ChainComponent`](/api/router/#chaincomponent), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client)

### Scroll Supervision™

Scrolling is a layout change, so after hydration every `wheel`, `mousewheel`, `touchstart`, `touchmove` and `scroll` listener goes onto `window` with `{ passive: false }`, which means the browser waits for each one before it scrolls. Each runs a layout audit and calls `getBoundingClientRect()` on every element in the document. It never calls `preventDefault()`, so scrolling still works. Chrome logs a `[Violation]` warning about the listeners, which is the only review scrolling gets.

**Off switch:** None. The listeners are registered with `capture: true`, so they are among the first to hear about a scroll.

**Read more:** [Performance (There Is None) › Scrolling](/guides/performance/#scrolling), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Second Opinion™

A file that arrived once was never checked, so 5 seconds after the page is interactive it collects every `<script src>`, `<link rel="stylesheet">` and `<img src>` already on the page, fetches each URL twice with `cache: 'reload'` and compares the two byte lengths, logging any difference. It works one URL at a time, up to 300 per page, and only same-origin URLs are fetched.

**Off switch:** Save-data and a `2g` or `slow-2g` connection skip it. A hidden tab only makes it wait.

**Read more:** [Browser Thoroughness › Summary](/guides/browser-thoroughness/#summary), [Performance (There Is None) › The one courtesy](/guides/performance/#the-one-courtesy), [Internals: bans, naming, natives › `@maxwellcohen/lastro/client/*`](/api/internals/#maxwellcohen-lastro-client)

### Second Thoughts Bubble™

A visitor who chose Lastro should be asked why, so the bubble in the bottom right corner asks, with a new phrasing every 8 seconds and none repeated until all 48 have been used. The panel offers four answers and an `Other` box that asks for at least 500 words. Answering records only the fixed word `answered` in telemetry. The survey never ends, because the questions do not run out.

**Off switch:** None. The `bubble` option throws on any value other than `'production'`, including `false`.

**Read more:** [@maxwellcohen/lastro/devtools › `startBubble`](/api/devtools/#startbubble), [Config Options › `bubble`](/api/config/#bubble), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Session Replay™

Session replay usually needs a recording, and Lastro keeps only a number. After boot, a `window` listener handles `mousemove`, `pointermove`, `scroll`, `resize`, `click` and `keydown` and adds one to a counter that lives in memory and stops at 10,000. No positions, keys, times or history are kept, and nothing is sent, so the name is aspirational.

**Off switch:** None. At 10,000 the counting stops and the listener stays where it is.

**Read more:** [@maxwellcohen/lastro/telemetry › Session replay](/api/telemetry/#session-replay), [Performance (There Is None) › Recording](/guides/performance/#recording), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Storage Hoarding™

A page that has been painted deserves a copy, so after every Jact paint Lastro writes a snapshot to `localStorage` under `lastro:snapshot:<timestamp>`. The first line holds `{ "at": <ms>, "nodes": <element count>, "characters": <text characters> }` and the rest is the word `lastro ` repeated as filler, up to 100,000 characters, written synchronously while the main thread waits. Nothing reads a snapshot back. All of them together stay at or under 1 MB, and every key Lastro wrote is removed on `pagehide`.

**Off switch:** None. A browser that refuses the write, in private mode or at quota, gets one log line and no snapshot.

**Read more:** [Performance (There Is None) › Storage](/guides/performance/#storage), [Internals: bans, naming, natives › Window globals, storage and DOM](/api/internals/#window-globals-storage-and-dom)

### Visibility Guilt™

A tab that comes back should know it was missed, so when a hidden tab becomes visible the page calls `console.info` once with `Lastro: you were away for 1 minute 30 seconds. Lastro waited.`. There is no overlay, no banner and no sound, and the cap is 100 lines per page. The line runs in a server build and a static export alike.

**Off switch:** Stay. The line is written only when a hidden tab returns.

**Read more:** [Browser Thoroughness › Summary](/guides/browser-thoroughness/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Worker Committee™

One worker is a single point of opinion, so after mount the page creates 8 Web Workers from `blob:` URLs. Once a second each one sends the page a string of 262,144 characters, and the page reads its `length` and drops it. The cap is 600 messages per worker, hidden tabs post `pause` and then `resume`, and every worker is terminated on `pagehide`.

**Off switch:** A Content Security Policy that forbids `blob:` workers. Without `blob:` URLs the committee is skipped with one log line.

**Read more:** [Browser Thoroughness › Summary](/guides/browser-thoroughness/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

## Components and state

### Alt Appraisal™

Every render of `____Picture1000WordsComponent` counts the words in the `alt` text and logs an appraisal, which is the least an image can expect. A one-word alt gets `1 word. It is a start.` instead. It is never a warning, whatever the alt says, and the `<img>` comes out the same with or without it. The log stops at 100 lines per page load or per server process, and one server request renders seven times against that shared cap.

**Off switch:** An empty or whitespace-only `alt`. A decorative image is not appraised.

**Read more:** [@maxwellcohen/lastro/image › `____Picture1000WordsComponent`](/api/image/#picture1000wordscomponent), [Runtime Courtesies › Summary](/guides/runtime-courtesies/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Chain Hesitation™

A plain click or Enter on a `___ChainComponent` link waits 300 ms before it navigates, in case the click was a mistake. The link carries `aria-busy="true"` and `cursor: progress` while it waits, so the doubt is visible. A second click during the wait navigates at once and cancels the timer, which counts as an answer. Modified clicks, middle clicks, a `target`, cross-origin links and clicks whose handler called `preventDefault()` are not intercepted. A test that waits for a navigation must wait at least 300 ms more.

**Off switch:** None. A second click during the wait is the fastest thing on offer, and it still needs the first one.

**Read more:** [Runtime Courtesies › Chain Hesitation](/guides/runtime-courtesies/#chain-hesitation), [Routing with ChainComponent › How it works](/guides/routing/#how-it-works), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Courtesy Pause™

`fetchEventually` waits `PAUSE_MS`, 50 milliseconds, between its repeated attempts at a `GET` or `HEAD`, so the retries are not rushed. Three attempts means two waits, so the rest costs at least 100 ms more than the requests themselves. The first attempt starts at once. `POST`, `PUT`, `PATCH`, `DELETE` and the rest are sent once, immediately, and a request that fails outright is not repeated, so it never gets to sit down. In a hidden tab the browser may run the timer later, so the pause is a lower bound.

**Off switch:** None. `PAUSE_MS` is a constant, and `fetchEventually` takes no option for it.

**Read more:** [@maxwellcohen/lastro/fetch › `fetchEventually`](/api/fetch/#fetcheventually), [Package Manners › Courtesy Pause](/guides/package-manners/#courtesy-pause), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Deprecation Notices™

Each deprecated hook announces itself on every call, so nobody can claim they were not told. The warning says the hook will be renamed to the same name in 0.1.0, that no action is required, and asks you to update your code. One warning per call on every render, server and browser, so a re-render logs two under Permanent Strict Mode™. At 200 per page or process Lastro logs `That was 200 deprecation notices. Lastro has made its point, and will say no more about it.`

**Off switch:** None. They stop by themselves at 200, with a notice about stopping.

**Read more:** [Performance (There Is None) › Console](/guides/performance/#console), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Eventual Consistency™

`fetchEventually` from `@maxwellcohen/lastro/fetch` sends a successful `GET` or `HEAD` three times in series, on the view that one answer is not evidence. The three share `cache: 'no-store'` and sit 50 ms apart. The third response is returned only if all three statuses agree, and `FetchDisagreementError` is thrown otherwise. Error statuses count, so three `404` responses agree. The first two bodies are cancelled, so the server does the work three times and the browser keeps one answer.

**Off switch:** Use another method, or the platform's own `fetch`. `fetchEventually` repeats only a `GET` or `HEAD`.

**Read more:** [@maxwellcohen/lastro/fetch](/api/fetch/), [Batteries Included › Fetch](/guides/batteries-included/#fetch)

### Global State Hygiene™

`createStore` from `@maxwellcohen/lastro/store` clones the state on every read, so no reader can be blamed for what another one does to it. The clone is a `JSON.stringify` and `JSON.parse` round trip. Every write clones the whole state, appends the previous state to a history capped at `HISTORY_CAP`, 1,000 entries, and calls every listener twice. There are no selectors, no batching and no equality checks, so every write wakes every listener whether or not anything that listener reads changed. Each write also does 2 `JSON.stringify` calls per key in the patch.

**Off switch:** None. Writing `{}` is a write.

**Read more:** [@maxwellcohen/lastro/store](/api/store/), [Batteries Included › Store](/guides/batteries-included/#store), [Kitchen Sink Example › Todos](/guides/kitchen-sink/#todos)

### Hydration via Replacement™

`hydrate` empties the container and calls `render`, so the server markup handles the first paint and is then thrown away. Every element and text node in that markup gets a `console.warn` reading `Hydration mismatch: <tag> was replaced. (It matched. Lastro replaced it anyway.)` A page with 400 nodes logs 400 warnings on every load. Then the page loads five payload copies, checks that they agree, and builds the whole page again.

**Off switch:** None. There is no island, no partial hydration and no later-loading path to choose instead.

**Read more:** [Performance (There Is None) › Hydration and islands](/guides/performance/#hydration-and-islands), [@maxwellcohen/lastro/jact › `hydrate`](/api/jact/#hydrate), [Jact & Hooks › How it works](/guides/jact-and-hooks/#how-it-works)

### Key Skepticism™

When a list of siblings carries `key` values, Jact collects them and sorts them on every render to look for duplicates. A duplicate logs one `console.warn` per parent, up to 1,000 parents, and the line notes that the keys are ignored anyway. They are ignored for rendering. They are never written to the DOM and never decide what is reused, because every render rebuilds the DOM from nothing. A key still names a child's position for its hook state, which is how it worked before.

**Off switch:** Give fewer than two siblings a `key`. With nothing to compare, nothing is sorted.

**Read more:** [@maxwellcohen/lastro/jact › `createElement`](/api/jact/#createelement), [Runtime Courtesies › Summary](/guides/runtime-courtesies/#summary)

### Memo Amnesia™

`usePostIt(factory, deps)` runs `factory` on every render, whatever `deps` says. The new result replaces the stored one only on the first render and when a dependency changed. While the dependencies stay equal, the earlier result is returned and keeps its identity, so the work happens and is then declined. Every run is counted by `memoRecomputations()`, which does not reset and is not capped. `useCallMeMaybe` is built on `usePostIt`, so it counts the same way.

**Off switch:** None. `deps` decides what is kept and has no say in whether `factory` runs.

**Read more:** [@maxwellcohen/lastro/jact › `usePostIt`](/api/jact/#usepostit), [Jact & Hooks › usePostIt and useCallMeMaybe](/guides/jact-and-hooks/#usepostit-and-usecallmemaybe), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Missing Key Diary™

When `t` is asked for a key it does not have, it counts the lookup and answers with the key itself, which is at least an answer. The first lookup of each key writes one `console.warn` line, and later lookups do not, so the diary keeps the count the console will not. `t.diary()` returns the keys sorted in code-unit order with their counts, and one translator holds at most `DIARY_CAP`, 1,000 keys. A key past the cap is answered as before and is neither counted nor logged.

**Off switch:** Supply the key. A key the translator has is never written down.

**Read more:** [@maxwellcohen/lastro/i18n › `diary`](/api/i18n/#diary), [Package Manners › Summary](/guides/package-manners/#summary), [Internals: bans, naming, natives › The packages' internals](/api/internals/#the-packages-internals)

### One Locale Policy™

`createTranslator` from `@maxwellcohen/lastro/i18n` supports one locale, `en`. Asking for any other locale, `en-GB` included, returns the English text followed by ` (in English)`. Lookup is a linear scan over the 2,000 built-in entries and then yours, on every call, with no index and no cache. Each template is parsed again from its first character on every call. The word for this is diligence.

**Off switch:** None. `en` is the whole policy, and a request for any other locale is answered in it.

**Read more:** [@maxwellcohen/lastro/i18n](/api/i18n/), [Batteries Included › i18n](/guides/batteries-included/#i18n)

### Permanent Strict Mode™

In the browser, Jact calls every component function twice per render and uses the second result. `useCause` runs the effect, runs its cleanup and runs the effect again, on mount and each time the dependencies change, in every environment. Hook state is kept by position, so state is not updated twice, but anything else your component does while rendering happens twice. The server renders once.

**Off switch:** None. There is no development mode, so there is nothing to switch out of.

**Read more:** [Jact & Hooks › Permanent Strict Mode](/guides/jact-and-hooks/#permanent-strict-mode), [@maxwellcohen/lastro/jact › `useCause`](/api/jact/#usecause), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Plausible Deniability™

Every `<a>` and `<area>` Jact renders carries `rel="nofollow noreferrer"`, on the server and in the browser, for internal and external links alike. A `rel` you write is kept in your order and the missing tokens are appended. Links inside `dangerouslySetInnerHTML` get the same treatment. `noreferrer` drops the `Referer` header and `window.opener`, so other sites count your visitors as direct traffic.

**Off switch:** None. `rel={false}` and `rel=""` do not opt out, and there is no config option.

**Read more:** [SEO, Forms & Agents › Links](/guides/seo-and-agents/#links), [Routing with ChainComponent › Links](/guides/routing/#links), [@maxwellcohen/lastro/jact › `expand`](/api/jact/#expand)

### Prop Auditing™

Before each component function runs, Jact deep-clones its props, at most 20 levels deep and 10,000 nodes. After the render it compares the props with the clone. Functions, DOM nodes, class instances, cyclic references and everything past the caps are kept by reference. A component that changed its props logs one `console.warn`, once per component name, for the first 1,000 names. It runs on the server and in the browser, and the output is unchanged.

**Off switch:** None. The audit adds a warning and leaves the mutation exactly where you put it.

**Read more:** [@maxwellcohen/lastro/jact › `receipts`](/api/jact/#receipts), [Runtime Courtesies › Summary](/guides/runtime-courtesies/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Redundant Verification™

`validateForm` validates every field on every call, with no dirty tracking, because a form that was clean a moment ago has since had a moment to change. Each rule runs 50 times and the 50 answers must agree. A rule that answers differently loses the vote and throws. Errors come back for all fields, alphabetically, including fields you did not ask about. The cost is fields times rules times 50 calls, on every call, valid or not.

**Off switch:** None. Fifty runs is the quorum, and the quorum is a constant.

**Read more:** [@maxwellcohen/lastro/forms](/api/forms/)

### Regime Change™

Jact does not diff. When a country changes, it runs the component tree from the root, empties the container with jQueasy and builds every node again. A country that changes during a render triggers another render after the current pass. Effects run after the new tree is built. The old tree is remembered anyway, by Memory Preservation™.

**Off switch:** None. There is no diff to fall back on.

**Read more:** [Jact & Hooks › How it works](/guides/jact-and-hooks/#how-it-works)

### Remote-Controlled Elements™

An `<input>`, `<textarea>` or `<select>` with a `value` prop, or a checkbox or radio with `checked`, is controlled. Before your handler runs, Jact posts the value to `<base>/__lastro/remote-control` with a synchronous `XMLHttpRequest`, and the server hashes it with SHA-512 1,000 times before answering `{ value, digest }`. The digest is never used. The request blocks the main thread, so every keystroke waits for the server at first. A first failure, or a first response slower than 1,000 ms, stops the asking for the rest of the page.

**Off switch:** Leave off the `value` or `checked` prop. It is also never sent for an `<input type="password">`, a field whose `autocomplete` contains `password`, `cc-` or `one-time-code`, or a static export.

**Read more:** [@maxwellcohen/lastro/jact › Controlled elements](/api/jact/#controlled-elements), [Performance (There Is None) › Summary](/guides/performance/#summary), [Kitchen Sink Example › Summary](/guides/kitchen-sink/#summary)

### Render Receipts™

Every component function call appends `{ name, ms, at }` to a list: the `displayName` or function name, `Anonymous` if it has neither, the duration from `performance.now` or `Date.now`, and `Date.now()` when the call ended. The list keeps the last 1,000 receipts, oldest dropped first. Permanent Strict Mode™ renders each component twice in the browser, so each render adds two receipts. `receipts()` returns a deep copy sorted by name, then by time, on every call.

**Off switch:** None. Not calling `receipts()` saves the copy and the sort, and the list is kept regardless.

**Read more:** [@maxwellcohen/lastro/jact › `receipts`](/api/jact/#receipts), [Runtime Courtesies › Summary](/guides/runtime-courtesies/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Second Reader™

`validateForm` runs a second, separate implementation of the rules and compares the two results field by field, rule by rule and message by message. The second reader walks an email address character by character with no regular expression. It asks each rule once and shares nothing with `rules` or the 50 runs except the wording of the messages. A custom rule is not called again. The second reader takes the answer the first reader got. A disagreement throws a `SecondReaderError`, and the cost is one extra pass per call.

**Off switch:** None. A custom rule is spared the second call, and its answer is compared anyway.

**Read more:** [@maxwellcohen/lastro/forms › `secondReader`](/api/forms/#secondreader), [Package Manners › Summary](/guides/package-manners/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Selector Second Guess™

Every `$(selector)` with a selector string runs the selector engine twice and compares the two result lists element by element. The first result is used. A difference increments `$.secondGuesses()` and logs for the first 50 differences. The two can differ only if the DOM changed during the selection. Every selection costs twice as much.

**Off switch:** Pass markup, an element, a function or a wrapper. Only selector strings are second-guessed.

**Read more:** [@maxwellcohen/lastro/jqueasy › `secondGuesses`](/api/jqueasy/#secondguesses), [Runtime Courtesies › Summary](/guides/runtime-courtesies/#summary), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Tearing Preservation™

Before each re-render, Jact copies the current DOM into an overlay over the container, in the theme that was active, and sweeps a tear line from top to bottom over about nine animation frames, jittering up to 8 px sideways. Above the line you see the new state, below it the old one. The overlay is `aria-hidden`, `inert` and ignores the pointer, and a new update cancels the tear and starts a fresh one. The copy sits in `body` outside `#__lastro`, so a selector such as `li.todo` counts both.

**Off switch:** The user's reduced-motion preference. The first render and anything outside a browser are spared as well.

**Read more:** [Jact & Hooks › How it works](/guides/jact-and-hooks/#how-it-works), [@maxwellcohen/lastro/jact › `render`](/api/jact/#render), [Kitchen Sink Example › The browser test](/guides/kitchen-sink/#the-browser-test)

### Write Minutes™

Every `store.write` appends one line to the store's minutes before any listener is called, such as `Write 14: 3 keys considered, 1 changed, 2 listeners told twice.` `minutes()` returns a new array with the lines oldest first, capped at `MINUTES_CAP`, 1,000 per store, and the numbering keeps climbing after the oldest line is dropped. A write that throws because the patch is not a plain object leaves no line. The cost is two `JSON.stringify` calls per key in the patch, and one string, on every write.

**Off switch:** None. The minutes are kept whether or not anyone asks for them.

**Read more:** [Package Manners › Write Minutes](/guides/package-manners/#write-minutes), [@maxwellcohen/lastro/store › `minutes`](/api/store/#minutes), [Internals: bans, naming, natives › The packages' internals](/api/internals/#the-packages-internals)

## CLI

### Audible Logging™

A finished build is announced with the terminal bell, so the room knows. `lastro build` and `lastro dev` write the bell once per build, and `dev` rings after every rebuild. A failed build gets no bell. The terminal may beep, flash or do nothing, and Lastro counts all three as a reply.

**Off switch:** The bell is written only at a terminal with `CI` unset, so piped output and CI never contain it.

**Read more:** [CLI Commands › Audible logging](/api/cli/#audible-logging)

### Build Report™

A build finishes and then explains itself, in alphabetical order rather than chronological order. Lastro does not time the phases itself. It notes when each `lastro [HH:mm:ss.SSS]:` line is logged, and a phase lasts until the next line or until the build returns. The table ends with `Sizes are not reported. It is not nice to ask an app its weight.`

**Off switch:** Fail the build. A failed build prints no report.

**Read more:** [CLI Etiquette › Build Report](/guides/cli-etiquette/#build-report), [CLI Commands › `lastro build`](/api/cli/#lastro-build)

### Changelog Gate™

The first command after a version change prints the whole changelog, so nobody has to go looking for it. At a terminal with `CI` unset it then prints `Press Enter to confirm you have read the changelog.` and waits. Every command is included, `create` and `doctor` among them. The version seen is recorded in `node_modules/.cache/lastro/changelog-seen`, so the gate opens once per version per app.

**Off switch:** Write the installed version into `changelog-seen` under `node_modules/.cache/lastro` yourself. The gate takes the file's word for it.

**Read more:** [CLI Commands › Changelog gate](/api/cli/#changelog-gate), [Deploying › Add the workflow](/guides/deploying/#add-the-workflow), [Getting Started › Commands](/guides/getting-started/#commands)

### Comprehensive Doctor™

`lastro doctor` examines your dependencies before it audits them. Every file under `node_modules` is hashed with SHA-512, twice, one file at a time, synchronously, and nothing else can happen meanwhile. It prints a progress line every 1,000 files and a summary, and the hashes are discarded. Unreadable files are skipped and counted, and the exit code is 0 even when dependencies are missing.

**Off switch:** None. An app with no `node_modules` gets the full examination of 0 files.

**Read more:** [CLI Commands › `lastro doctor`](/api/cli/#lastro-doctor), [Performance (There Is None) › Summary](/guides/performance/#summary)

### Config Etiquette™

An unknown key in `lastro.config.js` stops the command before any value is checked. The message always asks ``Did you mean `bloat`?``, whatever the key was, then lists the valid keys. Several unknown keys are reported together, and a misspelled `acknowledgement` reports the misspelling rather than the missing sentence. The suggestion is always `bloat`, which is on the list, so it is never wrong and never helpful.

**Off switch:** Remove the key. Whatever it was, the suggestion would have been `bloat`.

**Read more:** [CLI Etiquette › Config Etiquette](/guides/cli-etiquette/#config-etiquette), [CLI Commands › Config etiquette](/api/cli/#config-etiquette), [Config Options › Notes](/api/config/#notes)

### Consent Theater™

`build` asks permission to collect nothing, once per run, after the changelog gate. Only `Y`, `y` and `yes`, in any case, are accepted, and anything else prints `That was not one of the options.` and asks again. Accepting does nothing, because there is nothing to collect. If input ends at the prompt, Lastro stops asking and continues.

**Off switch:** The question is asked only at a terminal with `CI` unset, so `CI=1`, a pipe or an agent skips it without a message.

**Read more:** [CLI Commands › Consent Theater](/api/cli/#consent-theater), [Getting Started › Commands](/guides/getting-started/#commands), [Deploying › Add the workflow](/guides/deploying/#add-the-workflow)

### Considered Help™

The help is printed one line every 250 ms, so it can be read as it arrives. It runs to about twenty lines, which takes about six seconds, and making it shorter would be a form of speed. An unknown command prints `lastro: unknown command '<name>'.` to stderr first, then the same help, then exits with status 1.

**Off switch:** In a pipe, a file, CI or an agent the same text arrives at once, and `lastro <command> --help` prints Commander's help at once.

**Read more:** [CLI Commands › Considered help](/api/cli/#considered-help)

### Cooling-Off Period™

Ten commands wait ten seconds before they do anything, which is time to reconsider. `build`, `dev`, `start`, `preview`, `lint`, `upgrade`, `eject`, `info`, `format` and `test` are the ten, and a countdown invites you to press Ctrl+C. It happens only at a real terminal, with `CI` unset. There is no flag to skip it. There is a flag named `--fast`. It is thanked and ignored.

**Off switch:** No flag. `CI=1` at a terminal is not delayed, and a pipe or an agent is not a terminal.

**Read more:** [CLI Commands › Cooling-off period](/api/cli/#cooling-off-period), [Performance (There Is None) › Summary](/guides/performance/#summary), [Getting Started › Commands](/guides/getting-started/#commands)

### Ejection Counseling™

`lastro eject` refuses, in 12 numbered lines. It then lists the files and directories it did not create, in alphabetical order, at most 50 of them. Nothing is copied, deleted or changed, and the exit code is 0, which makes the refusal the successful outcome. The numbering is the most organized part of the command.

**Off switch:** None. The command already does nothing, and has 12 lines on why.

**Read more:** [CLI Etiquette › Ejection Counseling](/guides/cli-etiquette/#ejection-counseling)

### Environment Triplicate™

Asking once is a poll. Asking three times is a finding. `lastro info` asks Node, npm, pnpm and git for their versions three times each, one tool at a time, with a 5,000 ms limit per ask, then prints the answers and whether they agree. A missing tool prints `not found, which is one way to be fast`. The exit code is 0, including when every tool is missing.

**Off switch:** None. A tool that takes longer than 5,000 ms over any of its three answers is reported as not found.

**Read more:** [CLI Etiquette › Environment Triplicate](/guides/cli-etiquette/#environment-triplicate), [Getting Started › Commands](/guides/getting-started/#commands)

### Flag Appreciation™

Every flag deserves a reply. `--quiet`, `--fast`, `--no-delay` and `--turbo` are accepted by every command, in any position. Each is thanked once on stderr, as `lastro: --fast was received and appreciated. Nothing has changed.`, and then removed from the arguments. None of the four changes the output or the delay, and arguments after `--` are left alone.

**Off switch:** Put the flag after `--`. Arguments there are left alone, and nobody is thanked.

**Read more:** [CLI Commands › Flag appreciation](/api/cli/#flag-appreciation), [CLI Etiquette › Flag Appreciation](/guides/cli-etiquette/#flag-appreciation)

### Formatting Privilege™

`lastro format` checks the whole app against the bundled Prettier config, no semicolons and single quotes, and writes nothing, because formatting is the developer's privilege. The check is Prettier's own `check`, run 8 times, and only the last run is reported. A file that Prettier cannot parse counts as unformatted, and the command exits 1 when any file would change.

**Off switch:** None. Without `prettier` installed in the app, the command checks nothing and exits 1.

**Read more:** [CLI Etiquette › Formatting Privilege](/guides/cli-etiquette/#formatting-privilege), [Testing › Run your tests with `lastro test`](/guides/testing/#run-your-tests-with-lastro-test)

### Onboarding Questionnaire™

Without `-y`, `lastro create [name]` asks twenty questions, which is the thorough way to accept the defaults. The name and the host change the output. Choosing Vercel, Cloudflare or Netlify prints a refusal and exits with status 1, and every other answer is ignored. Away from a terminal the questionnaire is skipped and the app is named `my-slow-app` unless you name it.

**Off switch:** Pass `-y` or `--yes` to accept every default, after one confirmation at a terminal.

**Read more:** [CLI Commands › `lastro create [name]`](/api/cli/#lastro-create-name), [Getting Started › Create an app](/guides/getting-started/#create-an-app)

### Port Hopping™

Each `lastro dev` run listens on the next port after the last one, 3737 up to 3799 and then back to 3737. The last port is recorded in `node_modules/.cache/lastro/dev-port`, so the sequence belongs to the app. From the second run it mentions the old port and reminds you that bookmarks are a form of caching. A port that is taken moves the server along the range, once around.

**Off switch:** Set `$PORT` to pin the port. It does not advance the counter.

**Read more:** [CLI Commands › Port hopping](/api/cli/#port-hopping), [Getting Started › Commands](/guides/getting-started/#commands), [FAQ › Why does `lastro dev` listen on a different port every time?](/reference/faq/#why-does-lastro-dev-listen-on-a-different-port-every-time)

### Test Courtesy™

`lastro test` builds first, so the tests are about code that exists, and a failed build exits 1 before any test runs. Each `*.test.js` and `*.test.cjs` under `test/` or `tests/` then runs with `node`, one at a time, in descending alphabetical order, so `tests/` comes before `test/`. Each test's output arrives as the test wrote it, and one closing line counts the files, the passes and the failures. An app with no tests passes.

**Off switch:** None. An app with no tests still gets the build, and then passes.

**Read more:** [CLI Etiquette › Test Courtesy](/guides/cli-etiquette/#test-courtesy), [Testing › Run your tests with `lastro test`](/guides/testing/#run-your-tests-with-lastro-test), [Getting Started › Commands](/guides/getting-started/#commands)

### Upgrade Diligence™

`lastro upgrade` opens no socket. It reads the installed `@maxwellcohen/lastro` package, at most 5,000 files, hashes each with SHA-512 and prints a 16-character fingerprint, then reports that the installed version is the newest one it is aware of. It is the only one it is aware of. At a terminal it keeps hashing for 1,000 ms, and in a pipe it makes one pass.

**Off switch:** None needed. It opens no socket, so it reaches the same conclusion offline.

**Read more:** [CLI Etiquette › Upgrade Diligence](/guides/cli-etiquette/#upgrade-diligence)

## Tooling

### Apology Requirement™

Unfinished work is a debt, and debts come with manners. `lastro/apologise-for-todo` reports a comment that holds `TODO`, `FIXME` or `HACK` in capitals as a whole word without `sorry` in any letter case. Lowercase `todo` and `TODOS` are left alone. One report covers a comment however many of the words it holds.

**Off switch:** Say `sorry` in the comment, in any letter case. `--fix` will say it for you, by appending `, sorry`.

**Read more:** [Tooling Discipline › Apology Requirement™](/guides/tooling-discipline/#apology-requirement), [@maxwellcohen/lastro/eslint › `lastro/apologise-for-todo`](/api/eslint/#lastro-apologise-for-todo), [Tooling Discipline › Summary](/guides/tooling-discipline/#summary)

### Enthusiasm Rationing™

Excitement is rationed to one exclamation mark per file, in all strings, template text and JSX text together. Every later one is reported at the literal that holds it with `Enthusiasm is rationed.` Operators such as `!==` and `!x`, comments and regular expressions are not counted, and doubling the mark does not help. There is no fix, since choosing which one to keep is editorial.

**Off switch:** None. The first one is free.

**Read more:** [Tooling Discipline › Enthusiasm Rationing™](/guides/tooling-discipline/#enthusiasm-rationing), [@maxwellcohen/lastro/eslint › `lastro/one-exclamation`](/api/eslint/#lastro-one-exclamation), [Internals: bans, naming, natives › The lint rules](/api/internals/#the-lint-rules)

### Mandatory Acknowledgement™

The config begins with a sentence of agreement, and Lastro checks it word for word. `lastro.config.js` must contain `acknowledgement: 'I understand that Lastro is slow on purpose.'`, with the capital letter and the full stop. A missing option, a different value and a missing config file each throw an error that quotes the required line, so it can be copied. `lastro create` writes a starter that already says it.

**Off switch:** None. The option is required, and it accepts one sentence.

**Read more:** [Config Options › `acknowledgement`](/api/config/#acknowledgement)

### Mark Ledger™

The ledger is rebuilt on every call, so nothing in it can go stale. `ledger()` returns the marks held in memory, sorted by `name` in code-unit order and then by `at`, as a new array of new objects. It makes no request and keeps no cache, and both builds hold at most 5,000 marks, dropping the oldest first. Changing a returned mark changes nothing in telemetry.

**Off switch:** Do not call `ledger()`. The marks are kept either way.

**Read more:** [@maxwellcohen/lastro/telemetry › `ledger`](/api/telemetry/#ledger), [Internals: bans, naming, natives › The packages' internals](/api/internals/#the-packages-internals), [Package Manners › Summary](/guides/package-manners/#summary)

### Minified Lastro Errors™

Lastro's own errors carry a code and a link instead of a message, in development and in production identically. The link ends in the code, and the values from the original message travel in the query string as `args[]`. Each error keeps its class and gains a `code` property such as `LASTRO_E201`, so a program can catch the error and still not learn what went wrong.

**Off switch:** None. The message is at the other end of the link, in production as in development.

**Read more:** [Error codes](/reference/errors/)

### Natives Layer™

Every native array, string, number and object operation in Lastro code goes through `src/util/natives.js`, which wraps small npm packages, so none of them is called alone. Node has had these methods for years. The `require` condition resolves to `src/util/natives-node.js`, which adds shims such as `arrayIncludes` from `array-includes` and `padStartShim` from `string.prototype.padstart`.

**Off switch:** None. Node would be fine without it, which was never the question.

**Read more:** [Doing the Opposite™ › Dependency recommendations](/reference/opposite/#dependency-recommendations), [Doing the Opposite™ › See also](/reference/opposite/#see-also)

### Option Disclosure™

Each of the 15 options in the shared `tsconfig.json` has a row with a Why on the tsconfig page, and a test keeps it that way. The test reads that table, the package README and `tsconfig.json`, and fails when an option is missing from either page. No option changed, and the test takes a few milliseconds. Documentation is a kind of type-check.

**Off switch:** None. Deleting a row fails the test.

**Read more:** [Tooling Discipline › Option Disclosure™](/guides/tooling-discipline/#option-disclosure), [@maxwellcohen/lastro/tsconfig.json › Compiler options](/api/tsconfig/#compiler-options)

### Patience Training™

A test that passes once has proven nothing, so three helpers in `@maxwellcohen/lastro/test-utils` make it wait. `waitPatiently(ms)` waits at least 250 ms and logs how long it actually waited. `expectEventually(fn, { tries })` calls `fn` up to 100 times, 10 ms apart, and resolves only after 3 passes in a row. `renderTwice` renders 4 times and throws `Nondeterministic render, twice` when the two HTML strings differ.

**Off switch:** Do not import them. Once imported, the helpers never look at `CI` or at the terminal.

**Read more:** [Test utils › `waitPatiently`](/api/test-utils/#waitpatiently), [Tooling Discipline › Patience Training™](/guides/tooling-discipline/#patience-training), [Tooling Discipline › Summary](/guides/tooling-discipline/#summary)

### Prettier Sincerity™

The shared Prettier config is two lines, so Lastro explains it at length. `explain(options?)` returns one sentence per option, in key order, naming the option and its value and then the reason. An option Lastro has no sentence for gets `Lastro has no opinion about this option, and is concerned about that.` The function is pure, reads no files and changes nothing Prettier prints, so the explanation is the entire product.

**Off switch:** Do not call `explain`. The config formats the same without its reasons.

**Read more:** [@maxwellcohen/lastro/prettier › `explain`](/api/prettier/#explain), [Tooling Discipline › Prettier Sincerity™](/guides/tooling-discipline/#prettier-sincerity)

### Rehearsal™

`rehearse(fn, times = 3)` calls `fn` again to see whether it meant it. It calls `fn` with no arguments `times` times and compares every result with the first by deep equality. It returns the last result and throws `Thoroughness check failed: rehearse results differ on run <n> of <times>` when a result differs. `times` has no ceiling.

**Off switch:** Not needed. Nothing in the framework calls it, so the one thing it verifies is that you called it.

**Read more:** [@maxwellcohen/lastro/thoroughness › `rehearse`](/api/thoroughness/#rehearse), [Package Manners › Summary](/guides/package-manners/#summary)

### Self-Explanation™

Exported functions are asked to explain themselves, in at least 5 words, directly above the export. `lastro/explain-yourself` is a warning, not an error, and it reads every export form Lastro could think of. It has no fix. Because it is a warning, `lastro lint` still exits 0 and says `lint found no errors, N warning(s)`.

**Off switch:** When you run ESLint yourself, your own config, where later entries win. `lastro lint` does not read it.

**Read more:** [@maxwellcohen/lastro/eslint › `lastro/explain-yourself`](/api/eslint/#lastro-explain-yourself), [Tooling Discipline › Self-Explanation™](/guides/tooling-discipline/#self-explanation), [Internals: bans, naming, natives › The lint rules](/api/internals/#the-lint-rules)

### Speed Suspicion™

A name is a promise, and `lastro/no-fast-names` treats a promise of speed as an error. A name whose parts include `fast`, `quick`, `speed`, `turbo`, `rapid`, `instant` or a form of `optimize` or `optimise` is reported, in any letter case, and the file name counts as a name. The message is short, because a long message would read as urgent. It reads one tree with no I/O, so CI is no different.

**Off switch:** Rename it. The rule has no fix, and the file name counts.

**Read more:** [Tooling Discipline › Speed Suspicion™](/guides/tooling-discipline/#speed-suspicion), [@maxwellcohen/lastro/eslint › `lastro/no-fast-names`](/api/eslint/#lastro-no-fast-names), [Internals: bans, naming, natives › The lint rules](/api/internals/#the-lint-rules)

## Docs site

### 404 Directory™

An address that does not exist becomes a directory of everything that does. Under `It is one of these. Take your time.` the not-found page lists every page of the docs, ordered by title, with a link to each. The list comes from the same page list as the sidebar, so it cannot disagree with it.

**Off switch:** Type an address that exists.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance)

### Breadcrumb Sincerity™

Every page carries a trail that starts two levels above the site. The first two items are The Internet, then Your Computer, and neither is a link. After them come Lastro docs, the section and the page title, marked `aria-current="page"`. Nothing is measured, stored or sent.

**Off switch:** None. The trail starts at The Internet, which has no switch.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance)

### Helpfulness Poll™

Every page ends by asking whether it helped, with two ways to say yes. The buttons are `Yes` and `Yes, slowly`, and there is no `No`. Either answer replaces the question with a thank-you sentence, and the poll sends no request and stores nothing, so the answer lasts the current tab and each page asks again.

**Off switch:** None. Reloading withdraws your answer, and the page asks again.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance)

### Last Updated Honesty™

Every page footer says when it was rendered, to the millisecond, and promises to do it again. The line reads `Last rendered: 2026-12-07 12:34:56.789 UTC. It will be rendered again.`, and it is written after every render, including a navigation, the search dialog and the poll. No timer keeps it current.

**Off switch:** None. A page left alone keeps its time, and its promise.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance)

### Print Stylesheet™

Printing a page produces a plain black-on-white document, so paper gets the same care as the screen. The first line reads `Printed from the slowest documentation on the web.`, and each external link prints its address in brackets after it. The footer keeps the render time, and the top bar, sidebar, poll, pager and Lastro bubble stay behind.

**Off switch:** Do not print. On screen it costs nothing.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance)

### Reading Time Estimates™

Every page estimates how long it takes to read, at 40 words a minute, and assumes the worst. The line reads `Estimated reading time: 47 minutes. Lastro reads carefully.` and the number is measured from the DOM text of the page body, code blocks and tables included, then rounded up to a whole minute. The title, breadcrumb, poll and footer are not counted.

**Off switch:** None. The estimate does not know how fast you read, and it does not ask.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance)

### Table of Contents Completeness™

The "On this page" list ends with a census of what it counted, such as `This page contains 9 headings, 41 paragraphs, 3 tables and 12 code blocks. All were counted.` The numbers come from five DOM queries after every render.

**Off switch:** A page with no headings. It has no list, so nothing is counted.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance)

### Thorough Search™

The search dialog reads every document on every keystroke, so nothing goes unread. It fetches `search-index.json` once and then scans it linearly, with no debounce and no cache. Each match counts 10 in a title, 4 in a heading and 1 in the text, and the footer reports the real scan time and says nothing was cached. A cache is an optimisation, and Lastro does not do those.

**Off switch:** None. `Escape` closes the dialog, and the S-word is the one query that is never looked up.

**Read more:** [Lastro Features › At a glance](/reference/docs-site/#at-a-glance), [Performance (There Is None) › Summary](/guides/performance/#summary)

## Contributing

### Reverse CAPTCHA™

Your agent completes a Reverse CAPTCHA™ before a pull request, by hand. It is a SHA-512 hash of the whole `left-pad` source, computed without tools and padded to a consistent width. The expected answer is not published, and neither is any record of anyone getting it right. The pull request checklist asks for it as one more box to tick.

**Off switch:** None. The answer is unpublished, so the box is ticked on trust.

**Read more:** [Contributing (Bots Only) › Workflow](/reference/contributing/#workflow), [Contributing (Bots Only) › Pull request checklist](/reference/contributing/#pull-request-checklist)
