Pages are files in pages/ with a default-exported component. Components follow four naming rules that the build, the linter and your patience all enforce.

A Lastro page is a function that returns JSX, exported as the default of a file in `pages/`. Everything else in this guide is about the names. Lastro Naming Conventions(TM) are build errors, not suggestions, because a suggestion can be ignored and Lastro cannot stand to be ignored.

## Your First Page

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

There is no React import. JSX compiles through Jact (`@maxwellcohen/lastro/jact/jsx-runtime`), and the ambient types in `lastro-env.d.ts` make the editor agree. A page file also gets a `.server.ts` sibling if it needs data; see below.

## The Naming Rules (Four, and a Bonus)

1. Every component name ends in `Component`.
2. The full name, underscores included, has a **prime** number of characters. Pad with leading underscores (Lastro uses `left-pad`, and left-pad is load-bearing).
3. A component that is not a page lives in a file named after the component **reversed**. Files in `pages/` are exempt, because routes are roads, not components.
4. Components declared in the same scope appear in alphabetical order. Leading underscores do not count.
5. Bonus: names must not contain `fast`, `quick`, `speed`, `lazy`, `optimized`, `turbo` or `blazing`, or the S-word, because components must not make promises they cannot keep. The S-word is banned everywhere in your pages and components, in any case, and the build will tell you so.

## A Component That Passes

`BadgeComponent` has 14 characters, which is not prime. Three leading underscores make 17, which is. Its file is the full reversed name, underscores and all:

```tsx
// components/tnenopmoCegdaB___.tsx
export function ___BadgeComponent({ label }: { label: string }) {
  return <strong>{label}</strong>
}
```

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

`ListComponent` and `PageComponent` are both 13 characters (prime), and `L` comes before `P`, so rule 4 is satisfied. Note that a file may hold several components only if the others are nested or the file is a page: every top-level component must match the file name, and a file has only one name.

## Components That Fail (With the Real Errors)

Each of these is a build error. The message begins with `NamingConventionError:` and ends with "(Other frameworks would have let this slide. Lastro cares too much.)"

```tsx bad
// components/nottuB.tsx
export function Button() {
  return <button>Click</button>
}
```

```text
"Button" must end in "Component". Lastro believes a name is not finished until it is as long as the build.
```

A name with the right suffix but the wrong length gets an exact suggestion:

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

Out-of-order components:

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

And a name that makes promises:

```text
"FastComponent" contains "fast". Lastro components must not make promises they can't keep.
```

The same rules apply to JSX tags, so using a badly named component fails at the point of use as well as at the declaration.

## Let ESLint Pad It for You

You do not have to count. The shared flat config enforces the same rules as the build and can fix names automatically:

```js
// eslint.config.js
module.exports = require('@maxwellcohen/lastro/eslint')
```

```bash
npx eslint .         # find out how you really feel about your names
npx eslint . --fix   # let Lastro pad them for you
```

`--fix` renames the declaration, every reference in the file and every JSX usage to the suggested name (for example `ButtonComponent` becomes `__ButtonComponent`). It cannot rename files, so you still have to move `tnenopmoCnottuB.tsx` yourself. The config also includes a `scenic-route` rule that errors when you import a package e18e recommends as a replacement ("Lastro prefers the scenic route"; those packages are lovely, which is the problem), and a warning on `memo`.

## Loaders: `.server.ts`

A page may have a sibling `pages/name.server.ts` that exports `loader()`. Whatever it returns is passed to your component as props, along with `params`.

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

The loader receives `{ params, request }` and may be async. On the server the data is deep-cloned, serialized five times into the page, and left-padded. Export `ssr = false` from the same file to skip server rendering for that route: the server then sends "Loading, thoroughly..." and the browser renders the page by itself.

```ts
// pages/dashboard.server.ts
export const ssr = false
```

## Where Next

[Routing](/guides/routing/) covers dynamic routes and links, and [Jact & Hooks](/guides/jact-and-hooks/) covers `useCountry` and friends. Both will be happy to take as long as you need.
