Run `examples/kitchen-sink` from the repository when you want to trace a click all the way to the code that handles it. Start with the [layout](#layout), find the page under `pages/` and follow its imports. Six routes share one kitchen. Nobody has volunteered to do the dishes.

One app, six routes, every user-facing part of Lastro: `examples/kitchen-sink`, plus a browser test that clicks through all of it.

The other examples show one feature each. This one puts them in the same app: Jact state beside a store, a controlled input beside form validation, a loader beside translations, an image beside a health check. Then it waits to see which piece complains first.

## Prerequisites

- A checkout of the Lastro monorepo with `pnpm install` done. The app is a private workspace package, so it is not published.
- For the browser test: Chrome and `puppeteer-core`. See [Testing](/guides/testing/).

## Run it

```bash
pnpm --filter kitchen-sink build     # lastro build, about 15 seconds
pnpm --filter kitchen-sink start     # http://localhost:3000
pnpm --filter kitchen-sink test      # lastro test: builds, then runs test/*.test.js
pnpm --filter kitchen-sink lint      # lastro lint: builds, then lints 8 times
pnpm --filter kitchen-sink format    # lastro format: checks 8 times, writes nothing
```

`lint` finishes with `lint found no errors, 0 warning(s)`, and `format` with `all 21 file(s) are formatted`. Both lines are part of the app's contract. The integration test builds the same files, so a change to either one is a change to the app.

## Summary

| Route | What it does | What it exercises | Why |
| --- | --- | --- | --- |
| [`/`](#home) | Links to the other five routes. | `___ChainComponent`, `useHeadache` | A table of contents that makes you wait. |
| [`/todos`](#todos) | Adds, toggles and removes items. | `useCountry`, `useCause`, `usePostIt`, `useCallMeMaybe`, Remote-Controlled Elements™, `createStore`, `validateForm` | State in two places, so that both are exercised. |
| [`/contact`](#contact) | A form with three rules and polite errors. | `validateForm`, `useEgo`, controlled inputs | Validation should be seen to refuse. |
| [`/greeting/[name]`](#greeting) | Greets the name in the URL and counts its letters. | Dynamic route, `loader`, `createTranslator`, plurals | One parameter, one loader, two plural forms. |
| [`/gallery`](#gallery) | Three 32 by 32 PNG files. | `____Picture1000WordsComponent` | Tiny files, delivered at full size. |
| [`/status`](#status) | Reads the app's own health endpoint. | `fetchEventually`, `useCause`, [Health Check™](/guides/server-hospitality/#health-check) | The app asks the server how it feels, three times. |

## Layout

| Path | Contents | Why |
| --- | --- | --- |
| `pages/` | One file per route, and `[name].server.ts` for the loader. | Files are routes. |
| `components/` | `_NavComponent`, `___FieldComponent` and `TodoItemComponent`, each in a file named with its name reversed. | Naming Conventions™ apply outside `pages/`. |
| `lib/` | `todoStore.ts`, `schemas.ts` and `messages.ts`. | The pieces that tests can load without a page. |
| `public/` | `stripes.png`, `checks.png` and `gradient.png`. 32 by 32 pixels each, 119 to 1,793 bytes. | The build copies them to `dist/public/`. |
| `test/` | Four `*.test.js` files for `lastro test`. | The app has tests, which the starter does not. |

## Home

`pages/index.tsx` is the starter's home page without the date: a heading, a sentence and five `___ChainComponent` links. Every other page has the same links in `_NavComponent`. A click waits 300 ms (see [Chain Hesitation™](/guides/runtime-courtesies/#chain-hesitation)), fetches the next page and replaces the document.

## Todos

The list lives in a store, and the page holds a copy of it in `useCountry`. A listener, subscribed in `useCause`, copies every change into the page state. The store is the source of truth. The page is a mirror, and mirrors are not consulted.

```ts
// lib/todoStore.ts
import { createStore } from '@maxwellcohen/lastro/store'

export type Todo = { id: number; text: string; done: boolean }
export type TodoState = { todos: Todo[]; nextId: number }
export type TodoStore = ReturnType<typeof makeTodoStore>

// Makes a store that holds the todo list and a counter for ids.
export function makeTodoStore() {
  return createStore<TodoState>({
    todos: [{ id: 1, text: 'Wait for the build', done: false }],
    nextId: 2,
  })
}

// Adds one item to the end of the list.
export function addTodo(store: TodoStore, text: string) {
  const state = store.read()
  store.write({
    todos: [...state.todos, { id: state.nextId, text, done: false }],
    nextId: state.nextId + 1,
  })
}
```

The new item goes through `validateForm` before it is added. A blank item fails `required`, and an item over 40 characters fails `maxLength`. The refusal is shown above the list as a polite message of more than 120 characters. The apology is longer than the item was allowed to be.

The input is controlled (`value={draft}`), so every keystroke is a synchronous request to `/__lastro/remote-control` and a rebuild of the page. See [Controlled elements](/api/jact/#controlled-elements). Three things follow, and the test depends on all three:

| Behavior | What happens | Why |
| --- | --- | --- |
| Listener count | Each write calls the listener twice, so the page renders twice per change. | Global State Hygiene™. |
| Effect count | `useCause` subscribes, unsubscribes and subscribes again on mount. One listener remains. | Permanent Strict Mode™. |
| Server renders | The store is read, never written, on the server. Seven renders see the same list. | Loader Freshness™ requires that every render agrees. |

## Contact

Three controlled fields (`name`, `email`, `message`) and a Send button. On submit the page calls `validateForm` with the schema below and shows each error beside its field. A valid form shows a thank-you line that says nothing was sent.

```ts
// lib/schemas.ts
import type { FormRule } from '@maxwellcohen/lastro/forms'

export const todoSchema: Record<string, FormRule[]> = {
  text: ['required', { rule: 'maxLength', value: 40 }],
}

export const contactSchema: Record<string, FormRule[]> = {
  email: ['required', 'email'],
  message: ['required', { rule: 'minLength', value: 10 }],
  name: ['required'],
}
```

The form is client-only. A route has a loader for `GET`, and no handler for a form `POST`, so there is nowhere to send the values. Adding a handler is a framework feature, not an app feature. The button is a real button and the thank-you line is sincere.

## Greeting

`pages/greeting/[name].server.ts` reads the `name` param and returns it with its length. The page passes both to the translator.

```ts
// pages/greeting/[name].server.ts
// Supplies the visitor's name and its length to the page.
export const loader = ({ params }: { params: { name: string } }) => ({
  name: params.name,
  count: params.name.length,
})
```

```ts
// lib/messages.ts
import { createTranslator } from '@maxwellcohen/lastro/i18n'

// The strings of the greeting page, with one plural.
export const t = createTranslator({
  greeting: 'Hello, {name}. Thank you for waiting.',
  letters: 'Your name has {count, plural, one {# letter} other {# letters}}.',
})
```

| URL | Heading | Letters line |
| --- | --- | --- |
| `/greeting/Ada` | `Hello, Ada. Thank you for waiting.` | `Your name has 3 letters.` |
| `/greeting/Y` | `Hello, Y. Thank you for waiting.` | `Your name has 1 letter.` |

The count comes from the name because a loader must return the same data on all 7 server renders. A clock would give them seven answers, and the first comparison would fail the request.

## Gallery

Three `____Picture1000WordsComponent` elements with `src` and `alt` and nothing else. Any other prop is a [banned optimization](/guides/images/#banned-optimizations). The server inlines each file as base64, and the browser fetches the original again. The test checks both: `naturalWidth` is 32 on every `<img>`, and each file answers `200` with `image/png`. A picture that arrives twice is a picture that was worth the trip.

## Status

The page asks `/__lastro/health` through `fetchEventually`, which performs the `GET` three times in series. The server keeps the health answer for a minute, so at most one of the three renders every static route. The others are told how it went. The page shows `Status: ok (5 routes rendered)`, where 5 is the number of static routes. The dynamic route does not count, because it cannot be rendered without a value and nobody thought to supply one on your behalf.

```tsx
// pages/status.tsx
import { useCause, useCountry } from '@maxwellcohen/lastro/jact'
import { useHeadache } from '@maxwellcohen/lastro/head'
import { fetchEventually } from '@maxwellcohen/lastro/fetch'
import { _NavComponent } from '../components/tnenopmoCvaN_'

// The status page: asks the app's own health endpoint three times, in series.
export default function __StatusComponent() {
  useHeadache('Kitchen sink | Status')
  const [report, setReport] = useCountry(
    'Checking the health endpoint, three times, politely.',
  )
  useCause(() => {
    let current = true
    fetchEventually('/__lastro/health')
      .then((response) => response.json())
      .then((body) => {
        if (current)
          setReport(
            body.ok
              ? 'Status: ok (' + body.rendered + ' routes rendered)'
              : 'Status: not ok',
          )
      })
      .catch((error) => {
        if (current) setReport('Status: unreachable (' + error.message + ')')
      })
    return () => {
      current = false
    }
  }, [])
  return (
    <main>
      <_NavComponent />
      <h1>Status</h1>
      <p id="report">{report}</p>
    </main>
  )
}
```

The effect runs twice (Permanent Strict Mode™), and the first run is cancelled by its cleanup: the `current` flag keeps its answer out of the state.

## The unit tests

`lastro test` builds the app, then runs the files in `test/` in descending alphabetical order. They load the compiled output from `dist/server/fs/`, as described in [Testing](/guides/testing/#test-your-own-pages).

| File | What it checks | Helpers | Why |
| --- | --- | --- | --- |
| `test/store.test.js` | Add, toggle and remove. A listener hears each write twice. Every read is a new clone. The history has one entry per write. | `expectEventually` | The store is global, so it is tested globally. |
| `test/forms.test.js` | The contact and todo schemas: good input, a bad email, alphabetical errors, `maxLength`, and messages over 120 characters. | none | Politeness is a requirement. |
| `test/i18n.test.js` | Placeholders, `1 letter`, `3 letters`, `0 letters`, another locale (` (in English)`) and an unknown key. | none | `1 letters` is a bug. |
| `test/render.test.js` | Four routes rendered 4 times each, with the same output every time. | `renderTwice`, `waitPatiently` | A page that agrees with itself four times has made its case. |

The four files finish in about 3 seconds after the build. `waitPatiently(10)` waits 250 ms, because that is its minimum. Asking for less is not a request Lastro can grant.

## The browser test

`packages/lastro/test/kitchen.integration.js` runs as part of `pnpm test:integration`. It copies the app to a temporary directory, runs `lastro build`, starts `dist/server/index.js` on a free port and opens real Chrome with `puppeteer-core`.

| Check | How | Why |
| --- | --- | --- |
| Every route answers 200 | `page.goto` follows the three `301` redirects and reads the final status. | A route that redirects forever is still a route. |
| No blank screen | The `h1` has its text within 1 s of `DOMContentLoaded`, before hydration. | The server markup is the first paint. |
| Todos | Type `Buy tea` into the controlled input, click Add, toggle the item, remove it, then click Add with an empty field and read the refusal. | Every path of the page and the store. |
| Contact | Type `nope` as the email: one error, on `email` only. Replace it with `a@b.co`: no errors and the thank-you line. | Validation that refuses and then accepts. |
| Greeting | `/greeting/Ada` shows `3 letters`, and `/greeting/Y` shows `1 letter`. | Both plural forms. |
| Gallery | Three images with `naturalWidth` of 32, and each original served as `image/png`. | Inlined and fetched pictures both work. |
| Chain | Hydrate `/`, click the Status link, wait for `/status`, hydrate it and wait for `Status: ok`. | A navigation, then a fetch against the health endpoint. |
| Page errors | Every `pageerror` event on every tab is collected, and the list must be empty. | A console full of warnings is normal. An exception is not. |

The test is written around three facts about Lastro:

- **Hydration is slow, and it is the server that is slow.** A page waits for its `load` event before it hydrates, and `load` waits for about 100 font files. The server serves them one at a time (the [Single-File Line](/guides/server-hospitality/)), so a hydrated page costs about 4 seconds. Opening more tabs does not make it faster, and the test does not try. It hydrates only the four pages that need a click, a keystroke or a fetch, and checks the others at `DOMContentLoaded`. Its runtime without the build is about 15 seconds.
- **The page is rebuilt, so the old one is a ghost.** To wait for hydration, the test tags the server's `<main>` with `data-ssr` and waits until that element is gone.
- **Tearing Preservation™ leaves a copy of the page in the document.** For about nine animation frames after every update, an `aria-hidden` copy of the previous page sits in `body`, outside `#__lastro`. A selector such as `li.todo` counts both, old and new. Every selector in the test starts with `#__lastro main`, which the copy is never under.

```js
// packages/lastro/test/kitchen.integration.js
// The browser throws the server markup away and renders again. Tag the old <main> and wait until it is gone.
async function hydrated(tab) {
  await tab.evaluate(() => {
    document.querySelector('#__lastro main').setAttribute('data-ssr', '1')
  })
  await tab.waitForFunction(() => !document.querySelector('#__lastro main[data-ssr]') && document.querySelector('#__lastro main'), { timeout: TIMEOUT })
}
```

Without Chrome the test skips with a note. When `CI` or `LASTRO_STRICT` is set it refuses to skip. `KITCHEN_DIR` points it at another copy of the app, and `KITCHEN_TIMING=1` prints the time of each scenario.

## Costs

| Command | Time | Why |
| --- | --- | --- |
| `lastro build` | about 14 s | 6 routes compiled 3 times each, and type-checked 8 times (about 6 s of it). |
| `lastro test` | about 24 s | It builds first, then runs 4 files. |
| `lastro lint` | about 43 s | It builds first, then lints 8 times. |
| `lastro format` | about 6 s | 21 files, checked 8 times. |
| `kitchen.integration.js` | about 15 s plus the build | 4 hydrated pages at about 4 s each, one after another, because the Single-File Line serves one request at a time. |

`pnpm -r build`, `pnpm -r test` and `pnpm lint` include this app, so each of them grows by the time in its row.

## Known limits

| Limit | Why |
| --- | --- |
| `/contact` sends nothing. | Routes have no handler for `POST`. The page says so. |
| The todo list is lost on reload. | The store lives in the page. Persisting it is left as an exercise, and Lastro would like it to be a slow one. |
| Errors are collected on every page, including one that is navigating away. | The heartbeat of the old page used to throw when `___ChainComponent` replaced the document, because it audited a `document.body` that was not there yet. It now waits, and the test asserts zero errors. |
| `tsconfig.json` has no `"types": ["node"]`. | The starter's has it, because the starter depends on `@types/node`. This app has no Node code in `pages/`, `components/` or `lib/`. |

## Next steps

- [Writing pages and components](/guides/writing-pages/): the naming rules every file here follows.
- [Batteries included](/guides/batteries-included/): `store`, `i18n`, `forms` and `fetch`.
- [Testing](/guides/testing/): `lastro test`, `renderTwice` and the integration scripts.
- [Tooling discipline](/guides/tooling-discipline/): the lint rules this app passes.
- [Examples](/guides/examples/): a counter and a todo list with only Jact.
- [Getting started](/guides/getting-started/): the starter app, the first example.
- [Performance](/guides/performance/): what each command in this app is spending its time on.
- [Package manners](/guides/package-manners/): the checks the store, i18n, forms and fetch packages run for this app.
