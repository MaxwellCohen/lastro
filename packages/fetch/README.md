> [!WARNING]
> **Never use this framework.**

# Fetch

A wrapper around the global `fetch` with Eventual Consistency™. A successful GET or HEAD request is performed three times in series with `cache: 'no-store'`, and the last response is returned only if all three statuses agree. POST, PUT, PATCH and DELETE run once.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/fetch` subpath.

```js
const { fetchEventually } = require('@maxwellcohen/lastro/fetch')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `fetchEventually(url, options?)` | GET and HEAD: three requests in series, `cache: 'no-store'`, rejects with `FetchDisagreementError` unless the statuses agree. Other methods: one request. Options pass through, and Lastro adds no headers. | Once is a rumor. Repeating a write would be harmful, and Lastro is rude, never harmful. |
| `ATTEMPTS`, `PAUSE_MS` | `3` and `50`. `fetchEventually` waits 50 ms between the attempts of a repeated request (Courtesy Pause™). A write is sent once, at once. | Exact numbers, for the nervous. |

There is no caching, no deduplication and no timeout.

## Example

```js
const { fetchEventually } = require('@maxwellcohen/lastro/fetch')

fetchEventually('/api/status').then((response) => console.log(response.status))
```

## Documentation

Full reference: [Fetch API](https://maxwellcohen.github.io/lastro/api/fetch/).

Back to the [main README](../lastro/README.md).
