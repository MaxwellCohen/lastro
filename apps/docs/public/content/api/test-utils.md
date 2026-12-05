Test helpers for Lastro pages. Render a route twice, fetch it from a running server, and trust neither result until the other one agrees.

The test utilities are published as a subpath of `@maxwellcohen/lastro` (the workspace package behind them is private, out of modesty). They are CommonJS, like everything else here, and they are very thorough about rendering things more than once. If you are new to testing in Lastro, the [Testing guide](/guides/testing/) walks through a whole suite; this page is the reference.

```js
// test/imports.test.js
const { renderRoute, fetchRoute } = require('@maxwellcohen/lastro/test-utils')
```

## Exports

The module has exactly two exports. We would have written more, but the second render took a while.

### `renderRoute`

```ts
renderRoute(Page: Function, props?: object): string
```

Renders `Page` to a string with Jact's `renderToString`, then renders it a second time, and throws `Nondeterministic render` if the two strings differ. It returns the second render. The first one was a rehearsal.

```js
// tnenopmoCegaP.js
const { createElement, useCountry } = require('@maxwellcohen/lastro/jact')

function PageComponent(props) {
  const [count] = useCountry(props.start)
  return createElement('h1', null, 'Count: ', String(count))
}

module.exports = PageComponent
```

```js
// test/page.test.js
const assert = require('node:assert/strict')
const { renderRoute } = require('@maxwellcohen/lastro/test-utils')
const PageComponent = require('../tnenopmoCegaP')

assert.match(renderRoute(PageComponent, { start: 3 }), /Count: /)
```

A page that reads the clock, rolls dice or otherwise has a different opinion each time will throw. That is the feature. The two renders are compared with strict string equality, so a stray timestamp is enough to get you an error and a lesson.

Why: the first render is a rehearsal; the second render is the performance; the audience is you.

### `fetchRoute`

```ts
fetchRoute(url: string): Promise<string>
```

Fetches a rendered page from a running Lastro server and resolves with the response body as text. It uses `axios` with `responseType: 'text'` and an identity `transformResponse`, so JSON-looking pages are not helpfully parsed behind your back. It does not start a server for you. Run `lastro start` (port 3000 by default, or the `PORT` environment variable) or `lastro dev` (port 3737) in another terminal first.

```js
// test/live.test.js
const assert = require('node:assert/strict')
const { fetchRoute } = require('@maxwellcohen/lastro/test-utils')

fetchRoute('http://localhost:3000/').then((html) => {
  assert.match(html, /Welcome to Lastro/)
})
```

Why: `fetch` is a native, and Lastro admires natives from a safe distance. `axios` is a wonderful library, and it gets to do the work.

## Notes

- `renderRoute` renders on the server side of Jact, so it needs no DOM and no browser. It also does not run `pages/*.server.ts` loaders; pass the data in as `props`.
- Neither helper retries. If a render is flaky, so is your page, and Lastro would like to know about it.
- Test files that declare capitalized functions are subject to the [naming rules](/reference/rules/) like any other source file, so keep your components in their reversed-name files, as above.
