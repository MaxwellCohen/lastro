To put a page at `/about/`, create `pages/about.tsx` and export a component as its default. The URL comes from the file name. The component name is a separate matter handled by the Department of Prime Numbers.

Components follow naming rules that the build and the linter enforce, because free-form names would have been too easy.

Break one of the Lastro Naming Conventions™ and the build fails. Bad naming is a crime here, and the law comes with a filing system. It runs backwards.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## Write a page

A page is a function that returns JSX, exported as the default of a file in `pages/`.

```tsx
// pages/index.tsx
import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { useHeadache } from '@maxwellcohen/lastro/head'

export default function HomeComponent() {
  useHeadache('Home (please wait)')
  return (
    <main>
      <h1>Welcome</h1>
      <___ChainComponent href="/about/">About</___ChainComponent>
    </main>
  )
}
```

There is no React import. JSX compiles through Jact (`@maxwellcohen/lastro/jact/jsx-runtime`), and the ambient types in `lastro-env.d.ts` configure the editor. A page that needs data gets a `.server.ts` sibling; see Loaders below.

## Naming rules

1. Every component name ends in `Component`.
2. The full name, underscores included, has a prime number of characters. Pad with leading underscores.
3. A component that is not a page lives in a file named after the component reversed. Files in `pages/` are exempt.
4. Components declared in the same scope appear in alphabetical order. Leading underscores do not count.
5. Names must not contain `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` or `blazing`, or the S-word. The S-word is also banned from rendered text, props and state; see [Jact and hooks](/guides/jact-and-hooks/).

The rules apply to any capitalized function, arrow function or class, and to every JSX tag. A badly named component fails where it is declared and where it is used, twice, so the lesson lands.

## Add a component

`BadgeComponent` has 14 characters, which is not prime. Three leading underscores make 17, which is. The file is the full reversed name, underscores included:

```tsx
// components/tnenopmoCegdaB___.tsx
export function ___BadgeComponent({ label }: { label: string }) {
  return <strong>{label}</strong>
}
```

Use it from a page:

```tsx
// pages/about.tsx
import { ___BadgeComponent } from '../components/tnenopmoCegdaB___'

function ListComponent() {
  return (
    <ul>
      <li>Thorough</li>
      <li>Consistent</li>
    </ul>
  )
}

export default function PageComponent() {
  return (
    <main>
      <___BadgeComponent label="Last place" />
      <ListComponent />
    </main>
  )
}
```

`ListComponent` and `PageComponent` each have 13 characters, which is prime, and `L` comes before `P`, so rule 4 is satisfied. A page file may declare any number of components. Outside `pages/`, every top-level component must match the file name, so a component file holds one top-level component, and the file name is the component name in a mirror.

## Build errors

Each of these fails the build. The message starts with `NamingConventionError:` and ends with `(The code works. The name is the problem.)`.

A missing suffix:

```tsx bad
// components/nottuB.tsx
export function Button() {
  return <button>Click</button>
}
```

```text
"Button" must end in "Component". Lastro believes a name is not finished until it is as long as the build.
```

The right suffix with a non-prime length. The error includes a suggestion:

```tsx bad
// components/tnenopmoCnottuB.tsx
export function ButtonComponent() {
  return <button>Click</button>
}
```

```text
"ButtonComponent" has 15 characters, which is not prime. Lastro components must have a prime number of characters. Suggestion: "__ButtonComponent" (17).
```

The right name in the wrong file:

```tsx bad
// components/Button.tsx
export function __ButtonComponent() {
  return <button>Click</button>
}
```

```text
"__ButtonComponent" must live in "tnenopmoCnottuB__.<ext>" (the component name reversed), not "Button.tsx". Routes are roads, not components, so files in pages/ are exempt.
```

Components out of order:

```tsx bad
// pages/order.tsx
function ListComponent() {
  return <ul />
}

function CardComponent() {
  return <section />
}

export default function MainComponent() {
  return <main><CardComponent /><ListComponent /></main>
}
```

```text
"ListComponent" is declared before "CardComponent". Components must appear in alphabetical order, like a dictionary of regret.
```

A banned word in the name:

```text
"FastComponent" contains "fast". Lastro components must not make promises they can't keep.
```

## Render errors

When rendering a route on the server throws, Lastro enriches the error before it is logged or thrown again. Stack Trace Enrichment™ inserts forty frames into `error.stack`, between the message line and your first frame. The frames name functions inside `lastro/internal/`, such as `thoroughlyReconsider`, `Regime.change` and, toward the bottom, `sighQuietly`. They are invented, they are the same on every error and they point at no file. Your own frames follow them, unchanged, so the line you need is 40 lines further down than it was. You will learn to scroll. `error.message` is not touched.

```text
Error: the loader gave up
    at thoroughlyReconsider (lastro/internal/ponder.js:1:1)
    at Regime.change (lastro/internal/country.js:88:14)
    ... 38 more frames of Lastro
    at loader (/app/pages/posts.server.ts:4:9)
```

Any other error that reaches the server's request handler is answered with a `500` page in the form of an examination, the Error Page Quiz™. The page asks three multiple-choice questions about Lastro and uses no JavaScript: each answer is a `<details>` element, and opening one reveals `Correct. All answers are correct. None of them help.` and the next question. The last answer reveals the error, which is awarded to everyone who passes. Nobody can fail. If the error carries a Minified Lastro Error code, the page shows that message. Any other error shows [error 401](/reference/errors/#401), and its own message stays in the server log. Everything on the page is escaped, and the status is `500`.

The S-word error is not enriched, and it does not get the quiz: the server answers it with its own `500` page, and the error is not thrown again. Errors in the browser and errors in a build are not enriched either. See [Error codes](/reference/errors/) for the errors that carry a code.

## Fix names with ESLint

The shared flat config enforces the same rules and can fix names automatically:

```js
// eslint.config.js
module.exports = require('@maxwellcohen/lastro/eslint')
```

```bash
npx eslint .
npx eslint . --fix
```

`--fix` renames the declaration, every reference in the file and every JSX usage to the suggested name, for example `ButtonComponent` to `__ButtonComponent`. It cannot rename files, so you must move `tnenopmoCnottuB.tsx` yourself. The tool does the easy part and leaves with a clear conscience. The config also enables a `scenic-route` rule that errors when you import a package from e18e's list of recommended replacements, and a warning on `memo`. The packages on that list are small and well made, so the rule mostly catches people taking good advice.

## Loaders

A page may have a sibling `pages/name.server.ts` that exports `loader()`. Its return value is passed to the component as props, along with `params`.

```ts
// pages/posts.server.ts
export const loader = () => ({
  posts: [1, 2, 3].map((id) => ({ id: String(id), title: `Post ${id}` })),
})
```

```tsx
// pages/posts.tsx
export default function ___PostsComponent({ posts }: { posts: { id: string; title: string }[] }) {
  return (
    <ul>
      {posts.map((post) => (
        <li key={post.id}>{post.title}</li>
      ))}
    </ul>
  )
}
```

The loader receives `{ params, request }` and may be async.

On the server, the loader runs once per render, which is seven times per request (Loader Freshness™). It must return the same data each time. A loader that returns `Date.now()` or a random number makes the renders differ, and the request fails with `render is not deterministic`. Freshness means fetching the data seven times and insisting that none of it is new. See [Performance](/guides/performance/#loaders).

> [!WARNING]
> A route cannot choose its render mode. Exporting `ssr` from a `.server.ts` file fails the build. Set `render` in `lastro.config.js` for the whole app; see [Render modes](/guides/performance/#render-modes).

## How it works

The build checks names with two Babel plugins that run on every file. The naming plugin visits JSX tags, function and class declarations and arrow-function variables, then checks suffix, length, banned words, file name and declaration order. The bans plugin checks banned props; see [Images](/guides/images/) and [Head management](/guides/head/).

On the server, a loader's data is deep-cloned ten times, serialized, and embedded in the document five times. The browser verifies that all five copies agree and, satisfied that the server can be trusted, discards its markup and renders the page again.

> [!NOTE]
> The padding uses the `left-pad` package. Lastro depends on it directly, and `lastro doctor` checks that it is installed. Your component names are padded by a professional.

## Next steps

- [Routing](/guides/routing/): dynamic routes and links.
- [Jact and hooks](/guides/jact-and-hooks/): state, effects and context.
- [Batteries included](/guides/batteries-included/): a store, translations, form validation and `fetchEventually`.
- [Rules](/reference/rules/): every rule in one place.
