> [!WARNING]
> **Never use this framework.**

# Lastro kitchen sink

A small Lastro app that uses every user-facing piece of the framework together: routes, loaders, Jact hooks, Remote-Controlled Elements™, the image component, `useHeadache`, `store`, `i18n`, `forms`, `fetch`, `test-utils`, `lastro test`, `lastro format` and `lastro lint`. It is the integration proof: the app builds, the pages render twice, and a real browser clicks through all of it.

This is a private workspace package. See [`examples/starter`](../starter/README.md) for the minimal app, and the [Kitchen sink guide](https://maxwellcohen.github.io/lastro/guides/kitchen-sink/) for the same material with the code beside it.

## Quick start

```sh
pnpm --filter kitchen-sink build    # lastro build: about 15 s, type-checked 8 times
pnpm --filter kitchen-sink start    # lastro start: http://localhost:3000
pnpm --filter kitchen-sink test     # lastro test: builds first, then runs test/*.test.js
pnpm --filter kitchen-sink lint     # lastro lint: builds first, then lints 8 times; 0 errors, 0 warnings
pnpm --filter kitchen-sink format   # lastro format: checks 8 times, writes nothing
```

The browser test lives in the framework package: `pnpm --filter @maxwellcohen/lastro test:integration` runs `packages/lastro/test/kitchen.integration.js`, which builds a copy of this app, starts it on a free port and drives every route in headless Chrome.

## Pages

| Route | Files | What it does | Exercises | Why |
| --- | --- | --- | --- | --- |
| `/` | `pages/index.tsx` | Links to every other page. | `___ChainComponent`, `useHeadache` | A home page is a table of contents that waits. |
| `/todos` | `pages/todos.tsx`, `components/tnenopmoCmetIodoT.tsx`, `lib/todoStore.ts` | Adds, toggles and removes items. The new item is typed into a controlled input and validated before it is added. | `useCountry`, `useCause`, `usePostIt`, `useCallMeMaybe`, Remote-Controlled Elements™, `createStore`, `validateForm` | Global state, local state and a server round trip on every keystroke, in one list. |
| `/contact` | `pages/contact.tsx`, `components/tnenopmoCdleiF___.tsx`, `lib/schemas.ts` | A form with `required`, `email` and `minLength` rules. Errors are shown beside the field. Nothing is sent. | `validateForm`, `useEgo`, controlled inputs | A refusal should be polite, and the form should not pretend to have a backend. |
| `/greeting/[name]` | `pages/greeting/[name].tsx`, `pages/greeting/[name].server.ts`, `lib/messages.ts` | Greets the name in the URL and counts its letters: `1 letter`, `3 letters`. | Dynamic route, `loader`, `createTranslator`, plurals | The plural is the one job a single locale leaves for i18n to do. |
| `/gallery` | `pages/gallery.tsx`, `public/*.png` | Three 32 by 32 pictures. | `____Picture1000WordsComponent` | Small files at full size are still full size. |
| `/status` | `pages/status.tsx` | Reads `/__lastro/health` three times in series and shows the result. | `fetchEventually`, `useCause`, the health check | A page that asks the server how it is feeling, three times. |

Every page except `/` also renders `_NavComponent` (`components/tnenopmoCvaN_.tsx`), a row of `___ChainComponent` links.

## Tests

`lastro test` builds first, then runs the files in `test/` in descending alphabetical order.

| File | What it checks | Why |
| --- | --- | --- |
| `test/store.test.js` | Add, toggle and remove on a store; two notifications per write; clones; history; `expectEventually`. | Two notifications per write is the specification, so one would be a regression. |
| `test/forms.test.js` | The contact and todo schemas: valid input, a bad email, alphabetical errors, `maxLength`. | Politeness is a requirement. |
| `test/i18n.test.js` | Placeholders, the plural, another locale and an unknown key. | `1 letters` is a bug. |
| `test/render.test.js` | `renderTwice` on four routes, and `waitPatiently`. | Render twice, trust once. |

## Naming conventions

| Name | Length | File | Why |
| --- | --- | --- | --- |
| `HomeComponent`, `GreetingComponent` | 13, 17 | `pages/` | Pages are exempt from the reversed filename. |
| `___TodosComponent`, `_ContactComponent`, `_GalleryComponent`, `__StatusComponent` | 17 each | `pages/` | Underscores pad the length to a prime. |
| `_NavComponent` | 13 | `components/tnenopmoCvaN_.tsx` | A component file is the name, reversed. |
| `___FieldComponent` | 17 | `components/tnenopmoCdleiF___.tsx` | Underscores are part of the name. |
| `TodoItemComponent` | 17 | `components/tnenopmoCmetIodoT.tsx` | Seventeen is a prime that needs no padding. |

The app contains no word that the build bans, no `!` beyond the one a file may have, and a five-word comment above every exported function in `lib/` and `components/`.

## Known limits

- `/contact` is client-only. Lastro routes have no POST handler, so the form validates in the browser and sends nothing.
- The todo list forgets everything on reload, and so does the store.
- Every page needs about 4 seconds to hydrate, because it waits for its fonts. The integration test accounts for that.

Back to the [main README](../../README.md).

## License

[MIT](../../LICENSE)
