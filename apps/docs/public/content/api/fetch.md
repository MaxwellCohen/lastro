The platform's `fetch`, performed three times. Try `const response = await fetchEventually('/menu.json')` in the browser with a file at `public/menu.json`. Read the result with `await response.json()`. Three 200s can describe three different lunches. Only the last menu reaches your table.

```ts
import { fetchEventually } from '@maxwellcohen/lastro/fetch'
```

A wrapper around the global `fetch` with Eventual Consistency™. A successful GET or HEAD request is performed three times in series. The last response is returned only if all three statuses agree. Other methods run once. There is no caching and no deduplication, so nothing is trusted and nothing is shared.

The `exports` map resolves this subpath to `pkg/fetch/index.js` for both the `browser` and `require` conditions. The file is ES5 and has no dependencies. It calls the global `fetch` that exists when `fetchEventually` is called.

It touches no DOM. Its only timers are the two 50 ms pauses between requests, described below. It has no behavior of its own under `prefers-reduced-motion`, a hidden tab, a non-TTY, `CI` or a static export. Lastro adds no headers, cookies or identifiers to any request, and nothing is sent anywhere except where the URL you passed points. Whether that is the same origin as the page is up to you.

## Exports

### `fetchEventually`

```ts
function fetchEventually(url: string | URL | Request, options?: RequestInit): Promise<Response>
```

| Name | Type | Description |
| --- | --- | --- |
| `url` | `string \| URL \| Request` | Passed to `fetch` as given. |
| `options` | `RequestInit` | Passed to `fetch` as given, except that `cache` is always `'no-store'`. The object is copied: yours is never changed. Headers, credentials, bodies and abort-controller options are passed through untouched, and `fetchEventually` does nothing with them itself. |

**Behavior.**
- The method is `options.method`, else the `method` of a `Request`-like first argument, else `GET`, upper-cased.
- `GET` and `HEAD`: the request is sent, and when the response arrives Lastro waits `PAUSE_MS`, 50 milliseconds (Courtesy Pause™), and sends it again, waits again, and sends it a third time. Never in parallel. When the third response arrives, the three `status` values are compared. If they are all equal, the third response is the result. Error statuses count: three `404` responses agree.
- The first and second responses are never read. Their bodies are cancelled, so the server does the work three times and the browser keeps one of the results.
- If any request fails outright (a network error, for example), the promise rejects with that error at once. It is not retried. Responses already received are released.
- `POST`, `PUT`, `PATCH`, `DELETE` and every other method: sent exactly once, and the response is returned untouched. Sending a write three times calls for an apology Lastro would have to mean.
- The first request starts at once. The two pauses are the only waiting that `fetchEventually` adds: 100 milliseconds per call. A hidden tab may run its timers later than 50 ms, as browsers allow. A request that fails outright rejects at once, with no pause, and every other method is sent immediately.
- No timeout. A slow server makes a `GET` three times slower, and Lastro is in no hurry to interrupt it.

**Returns** a promise for the last `Response`.

**Errors.** Rejects with:

| Error | When | Why |
| --- | --- | --- |
| `FetchDisagreementError` | The three statuses differ. The message names the method, the URL and the statuses. `error.statuses` holds the three numbers. | A server that cannot agree with itself should not be quoted. |
| `TypeError` | There is no global `fetch`. | Lastro cannot fetch what does not exist. |
| the error from `fetch` | A request failed. | Passed through. |

```ts
const response = await fetchEventually('/api/status')
// three requests, in series, cache: 'no-store', one Response
```

### `ATTEMPTS`

```ts
const ATTEMPTS: 3
```

How many times a `GET` or `HEAD` request is performed.

### `PAUSE_MS`

```ts
const PAUSE_MS: 50
```

How many milliseconds `fetchEventually` waits between the repeated attempts of a `GET` or `HEAD` request.

## Cost

| Method | Requests | Why |
| --- | --- | --- |
| `GET`, `HEAD` | 3 in series, 2 pauses of 50 ms | The server may think of something better, and is given a moment. |
| everything else | 1 | Lastro is rude, never harmful. |

## Removed APIs

None.

## See also

- [Batteries included](/guides/batteries-included/)
- [telemetry](/api/telemetry/)
