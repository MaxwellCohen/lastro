Build the starter and run `pnpm start`, which listens on port 3000. Then try `curl -sSL -D - -o /dev/null http://localhost:3000/`. The headers show three redirects followed by the page. The URL has to go around the block a few times before Lastro lets it park.

Eight things `lastro start` does to every page it serves, and to a few URLs that are not pages: ETag Theater™, Middleware Parade™, Response Proofreading™, Sitemap Completeness™, Health Check™, HTML Padding™, Graceful Shutdown™ and Trailing Thoughts™.

All eight run in the Node server (`lastro start` and `lastro dev` in server mode). None of them changes the page a visitor sees. They change how long the visitor waits to see it. Each one adds time in a different place, so the wait has variety.

## Prerequisites

- A Lastro project that is built and served with `lastro start`; see [Getting started](/guides/getting-started/).
- A browser or `curl`. Several of these features are visible only in headers and in the last 70 KB of the page source.

## Summary

| Feature | What it does | Cost | Why |
| --- | --- | --- | --- |
| [ETag Theater™](#etag-theater) | Gives every page a strong `ETag`, reads `If-None-Match`, reports the result and sends the full `200` anyway. | 100 SHA-512 rounds. | A validator is a promise. A `304` is a promise kept. |
| [Middleware Parade™](#middleware-parade) | Passes every request through 100 named middlewares that do nothing. | 100 event-loop turns. | Routing should not feel unaccompanied. |
| [Response Proofreading™](#response-proofreading) | Parses and re-serializes each page 3 times and checks that its visible text is unchanged. | 3 parses and 3 serializations. | The page was correct the first time. It deserves to hear it again. |
| [Sitemap Completeness™](#sitemap-and-robots) | `GET /sitemap.xml` renders every static route, dates each one now, and thanks crawlers 1,000 times. | One full render per static route, at most once a minute. | A sitemap entry is a claim. Lastro checks its claims. |
| [Health Check™](#health-check) | `GET /__lastro/health` renders every static route before it answers. | One full render per static route, at most once a minute. | Healthy means able to do the whole job. |
| [HTML Padding™](#html-padding) | Appends 64 KiB of whitespace in a comment to the end of every page. | 65,536 more bytes per page, before compression. | A page that weighs more is a page that means more. |
| [Graceful Shutdown™](#graceful-shutdown) | On `SIGTERM` or `SIGINT`, says goodbye to each request it served, up to 50. | Up to 3 seconds at a terminal. | Leaving is also a request. |
| [Trailing Thoughts™](#trailing-thoughts) | Ends every page with a comment holding its timing breakdown as a 40-column table. | One comment of about 1.5 KB. | The time went somewhere. It should say where. |

## ETag Theater

Every HTML response carries a strong `ETag`: the SHA-512 of the document, hashed 100 times, written as 128 hexadecimal characters in double quotes.

The server reads the request's `If-None-Match`, compares it with the `ETag`, and says what it found in `x-lastro-etag-matched`. It then sends the whole `200` body. It never sends a `304` for a page. Knowing the page has not changed is a reason to send it again.

| `If-None-Match` | `x-lastro-etag-matched` |
| --- | --- |
| Missing. | `no validator was sent` |
| A comma-separated list that contains this `ETag`, or contains `*`. | `yes, and here it is again` |
| Anything else. | `no, but thank you for asking` |

The hash covers the document as rendered, before Trailing Thoughts and HTML Padding are appended. Trailing Thoughts carries the timings of the request that made it, so hashing it would make a match impossible. As a result the same page gives the same `ETag` until something it contains changes. A page whose loader returns different data each time gives a different `ETag` each time.

The comparison is exact. A weak validator (`W/"..."`) is not equal to a strong one, so it does not match.

```sh
curl -s -D - -o /dev/null http://localhost:3000/?lastro-hop=3 -H 'If-None-Match: "x"' | grep -i etag
```

Static files keep their own `ETag` and still answer `304` when the validator matches. This feature is for pages only.

## Middleware Parade

Before a request is routed, it passes through 100 middlewares. Each one is `async`, has a name, does nothing, and yields to the event loop once with `setImmediate`. The yield is the work.

The names are an adjective and a noun, in order: `courteous-usher`, `patient-usher`, and so on through `unhurried-archivist`. All 100 are different. There is no way to configure, reorder or remove them.

| Measure | Value |
| --- | --- |
| Middlewares per request | 100 |
| Event-loop turns per request | 100 |
| Typical cost | 2 ms warm, 15 ms for the first request after start |
| Server-Timing entry | `parade` |
| Response header | `x-lastro-parade: 100 middlewares` |

The parade runs inside the Single-File Line, after the request has reached the front. A request that arrives later never overtakes one that arrived earlier. This applies to redirects, `/_lastro/` files and the health check too. The two POST endpoints that read bodies are the exception (see Interactions). The suspense font `/__lastro/suspense.woff2` keeps its own line, as before.

## Response Proofreading

Before a page is sent, the server parses the HTML, serializes it and parses the result again, 3 times in a row. It uses `cheerio`, which is already a dependency and which uses `parse5`. No new package was added.

After each pass it compares the visible text with the visible text of the original. Visible text is the text of the document with `script`, `style`, `noscript` and `template` elements removed and whitespace collapsed to single spaces.

| Outcome | What happens |
| --- | --- |
| Text unchanged after all 3 passes | Nothing. |
| Text changed on a pass | One line is written to standard error: `Lastro proofreading: the visible text changed on re-serialisation pass <n> of 3. The page is served as written.` |
| Any error | The page is served as written. Proofreading is never fatal. |

The original string is always what is sent. The re-serialized copies are discarded. Server-Timing entry: `proofread`. A small page costs about 5 ms.

## Sitemap and robots

`GET /sitemap.xml` renders every static route, meaning every route without a parameter, then answers with an XML sitemap. Dynamic routes such as `/posts/[id]` are not listed, because the server does not know their values.

| Part | Value |
| --- | --- |
| Content type | `application/xml; charset=utf-8` |
| `<loc>` | The request's origin plus the route pattern. |
| `<lastmod>` | The current time, as an ISO 8601 string. It changes on every request. |
| Route comments | One comment per route saying it was rendered, or that it did not render. |
| Thank-you comments | Exactly 1,000, at the end: `Thank you for crawling, crawler <n> of 1000.` |
| Server-Timing entry | `sitemap` |
| Cache | `no-store` for the client. The server keeps the rendered result for 60 seconds, per origin, so repeated requests do not render every route again. |

A route that fails to render is still listed. Its comment says it did not render. The sitemap is not the place to find out why; the Health Check is.

`GET /robots.txt` answers only when the app's `public/` folder has no `robots.txt`. If it has one, that file is served instead, exactly as before. The generated file is:

```text
User-agent: *
Allow: /
Sitemap: http://localhost:3000/sitemap.xml
# Etiquette 1 of 500: Be kind to the Single-File Line.
```

The last line repeats with a different number and a different sentence, 500 times. The sitemap line uses the request's origin. A `sitemap.xml` in `public/` is also served as is, and then nothing is rendered.

## Health check

`GET /__lastro/health` renders every static route once, then answers:

```text
{"ok":true,"rendered":3,"ms":1.63}
```

| Field | Meaning |
| --- | --- |
| `ok` | `true` if every static route rendered. |
| `rendered` | The number of static routes that rendered. |
| `ms` | The time the renders took, in milliseconds. |
| `failed` | Present only when a route failed to render. The status is then `503` instead of `200`. |

The server keeps the result for 60 seconds, per origin. A request inside that minute is answered from the kept result and renders nothing.

The endpoint is outside the redirect chain: it is never welcomed with `301` redirects, so a load balancer can use it. It is inside the Single-File Line, so it waits its turn like every other request. Server-Timing entry: `health`. The renders it performs are not itemised in that header.

## HTML Padding

The last thing in every HTML page is a comment holding 65,536 bytes of whitespace: 1,024 lines of 63 spaces and a newline. Its first line says so:

```text
<!-- Lastro HTML Padding: the next 64 KiB are whitespace, added so that this page weighs more. It is after all content and scripts, so nothing waits for it.
```

It follows every tag and every script, and it follows Trailing Thoughts. The browser has everything it needs to paint before the padding arrives, so first paint is not delayed. The padding compresses to a few dozen bytes with Brotli or gzip, so the transfer grows by almost nothing. The uncompressed size, the souvenirs held in memory and the compression time all grow. Server-Timing entry: `padding`.

## Graceful shutdown

On `SIGTERM` or `SIGINT`, `lastro start` stops accepting connections, drops open ones, and writes a farewell to standard output for each request it served in this session.

| Step | Behavior |
| --- | --- |
| 1 | Writes `Lastro received SIGTERM and has stopped accepting connections.`, or the same line naming `SIGINT`. |
| 2 | Writes one line per request served, up to 50: `Goodbye, GET /about (200). Request 2 of 7.` |
| 3 | If more than 50 were served, writes one more line: `<n> further requests were thanked privately.` |
| 4 | Waits up to 3,000 ms if standard input and standard output are both terminals and `CI` is unset. Otherwise waits 0 ms. |
| 5 | Exits with code 0. |

A second `SIGINT` or `SIGTERM` during the wait exits at once. If open connections have not closed after 1 second, shutdown continues without them. The server keeps the first 50 requests and a count, so memory does not grow with traffic.

Non-interactive runs (tests, CI, a process manager) do not wait. Nothing about this is configurable.

## Trailing thoughts

Every page ends with a comment, placed before the padding, that lists the Server-Timing steps taken up to that moment. The table is 40 columns wide. Step names longer than the column are cut with `~`.

```text
<!-- Lastro Trailing Thoughts: where the time went, up to the moment this comment was written.
+--------------------------------------+
| step                        duration |
+--------------------------------------+
| parade                       14.00 ms |
| render                        3.13 ms |
| proofread                     5.22 ms |
+--------------------------------------+
Compression and the total are in the Server-Timing header only. -->
```

The table is in the body and not in the headers, because the response headers are already large. Compression and `total` happen after the comment is written, so only the header lists them. A page with a loader has more rows, because every fresh load and clone is a step.

## Interactions

| Case | Behavior |
| --- | --- |
| Static export (`render: 'client'` or `--csr`) | There is no server. None of this runs. The docs site is a static export and has no `/sitemap.xml` from Lastro. |
| `HEAD` request | Same headers as `GET`, no body. |
| Request with `Accept-Encoding: br` or `gzip` | Everything above applies to the document before compression. The `ETag` is of the uncompressed document. |
| Reduced motion, hidden tab | Not applicable. These are server features and nothing is sent to the browser to animate. |
| Non-interactive (not a TTY, or `CI` set) | Graceful Shutdown does not wait. Everything else is unchanged. |
| Total header size | The test keeps all response headers, with cookies, under 15 KB. The Cookie Jar™ is about 3.1 KB, so the starter's page headers measure about 6.4 KB. The new headers add about 330 bytes. |
| Request bodies | `POST /__lastro/remote-control` and `POST /__lastro/telemetry` read at most 64 KiB, counted while reading. More gets a `413` with a polite plain-text body, the request is not read further and the connection closes after the answer. The body must arrive within 2 seconds, or the answer is `408`. Both endpoints answer outside the Single-File Line, so a client that never finishes talking holds up nobody. |
| Server timeouts | `requestTimeout` is 10 seconds for a whole request and `headersTimeout` is 5 seconds for the headers. |
| Journal | The request journal redacts `cookie`, `set-cookie`, `authorization` and `proxy-authorization`, replaces the `x-lastro-apology` value with its length, and never blocks: at a terminal the write is synchronous, elsewhere an entry is dropped if stdout is behind. |
| Server Souvenirs™ | The server keeps at most 1,000 pages and at most 64 MiB. The oldest are dropped first, and at least one is always kept, so memory reaches a plateau. |

Nothing in this guide collects or sends data. The sitemap, the robots file and the health check describe the same server that answers them.

## Next steps

- [Performance](/guides/performance/): the rest of what the server does to each response.
- [SEO and agents](/guides/seo-and-agents/): what a crawler is told.
- [Deploying](/guides/deploying/): hosting a Node server.
- [Internals](/api/internals/#the-runtime-surface): every endpoint and header in one table.
