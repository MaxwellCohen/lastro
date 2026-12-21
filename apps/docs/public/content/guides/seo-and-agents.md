Lastro asks every search engine not to index your site, then gives it a sitemap. This guide covers what Lastro tells crawlers and agents, and the part you do by hand.

To see what a crawler sees, build the starter, run `pnpm start`, and open `/sitemap.xml` and `/robots.txt` on that server. A static export has neither, so add your own files under `public/` before building.

Lastro generates no `llms.txt`, social images or structured data, and it has no form actions or coding-agent tooling. Frameworks with metadata APIs exist, and they are welcome to the search traffic.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## Summary

| Topic | What Lastro does | Why |
| --- | --- | --- |
| [Titles and descriptions](#titles-and-descriptions) | Set in the browser, after hydration. The server HTML says `Lastro`. | A crawler that does not run JavaScript gets a mystery. |
| [Indexing](#indexing) | Every page says `noindex, nofollow`, in a meta tag and in a header. | Lastro would rather not be found. |
| [Sitemap](#sitemap) | `lastro start` serves one that renders every static route. A static export has none. | A sitemap is a claim, and Lastro checks its claims. |
| [robots.txt](#robots-txt) | `lastro start` serves one that allows everything, unless `public/` has its own. A static export has none. | Everyone is welcome, eventually, with 500 lines of etiquette. |
| [Links](#links) | Every `<a>` and `<area>` gets `rel="nofollow noreferrer"`, your own pages included. | Lastro links to things. It does not vouch for them. |
| [llms.txt and Markdown](#llms-txt-and-markdown) | Emits neither. | The robots can read the docs like everybody else. |
| [Social images](#social-images) | Generates none. The only image it makes is its own logo. | A link card with nothing to show is never misleading. |
| [JSON-LD](#json-ld) | No helper. A raw `<script>` works, and you escape it. | Structured data is for pages that know what they are. |
| [Forms](#forms) | No form or action primitive, and no way to receive a `POST`. | Lastro prefers to do the talking. |
| [Coding agents](#coding-agents) | No MCP server, skills or agent rules for building apps. | Agents write Lastro. Using it as well seemed a lot to ask. |

## Titles and descriptions

`useHeadache` sets the title and description in the browser, once the page has hydrated. The server renders every page with the title `Lastro` and no `<meta name="description">`, whatever the page asks for. A static export is the same.

Any crawler, link preview or agent that skips JavaScript therefore gets the same one-word title on every URL of your site. It is an easy title to remember. See [Head management](/guides/head/#set-a-title).

## Indexing

Every page carries `<meta name="robots" content="noindex, nofollow">` as the second tag of its head (Stage Fright™). That covers server-rendered pages, the shells of a static export, the 404 and 500 pages and the receipt page. `lastro start` also sends `x-robots-tag: noindex, nofollow` on every response, which covers the files that have no head: scripts, images, the sitemap and `robots.txt`.

| Where | What | Applies to |
| --- | --- | --- |
| `<head>` | `<meta name="robots" content="noindex, nofollow">` | Every HTML page, in a server build and in a static export. |
| Response header | `x-robots-tag: noindex, nofollow` | Every response from `lastro start`. A static host sends its own headers. |

The [sitemap](#sitemap) still lists every static route and thanks 1,000 crawlers, and [`robots.txt`](#robots-txt) still allows all of them. That part is deliberate: a crawler that is blocked by `robots.txt` never reads the page, so it never sees `noindex`. Lastro invites everyone in and then asks them to forget the visit.

There is no option, and `useHeadache` cannot change the tag. A second `<meta name="robots">` in your JSX renders in the body, where crawlers do not look for it. If you want your site in a search index, a framework with a metadata API will put it there.

## Sitemap

**In a server build**, `lastro start` answers `GET /sitemap.xml` with every static route, unless `public/sitemap.xml` exists. It renders each route first and appends 1,000 thank-you comments. Dynamic routes are not listed, because the server does not know their values. See [Server hospitality](/guides/server-hospitality/#sitemap-and-robots).

**In a static export** there is no sitemap. Write the file yourself, or have a script in your repository write it from the same `paths` your routes export, and put it in `public/`.

`public/` is copied to the output root of a static export. A server build serves it from `dist/public/` for any URL that no route matches.

> [!WARNING]
> The server build maps only a handful of extensions to a content type: `.js`, `.css`, `.png`, `.jpg`, `.webp`, `.woff2`, `.wav`, `.html` and `.json`. Everything else, including `.xml`, `.txt` and `.svg`, is sent as `application/octet-stream`. A static host chooses its own types.

## robots.txt

**In a server build**, `lastro start` answers `GET /robots.txt` with a file that allows every crawler, links the sitemap and carries 500 comment lines of etiquette. If `public/robots.txt` exists, that file is served instead, as `application/octet-stream`, so some browsers will offer to download it. See [Server hospitality](/guides/server-hospitality/#sitemap-and-robots).

**In a static export** there is no `robots.txt`. Add `public/robots.txt` by hand, and it lands at the output root.

Nothing in Lastro treats crawlers differently from visitors, AI crawlers included. Everybody waits.

## Links

Every `<a>` and `<area>` Jact renders carries `rel="nofollow noreferrer"` (Plausible Deniability™). It applies on the server and in the browser, to internal and external links alike, to `<___ChainComponent>`, and to links in HTML passed through `dangerouslySetInnerHTML`.

```tsx
// pages/links.tsx
export default function ___LinksComponent() {
  return (
    <main>
      <a href="/about/">About</a>
      <a href="https://preactjs.com/" rel="noopener">A faster framework</a>
    </main>
  )
}
```

```html
<main><a href="/about/" rel="nofollow noreferrer">About</a><a href="https://preactjs.com/" rel="noopener nofollow noreferrer">A faster framework</a></main>
```

| Token | Effect | Why |
| --- | --- | --- |
| `nofollow` | Asks search engines not to count the link as an endorsement. That includes links to your own pages. | Lastro has seen your About page and would rather not comment. |
| `noreferrer` | The browser sends no `Referer` header and sets no `document.referrer`, and a `target="_blank"` page gets no `window.opener`. Other sites' analytics count your visitors as direct traffic. | Where your visitors have been is their own business. |

A `rel` you write is kept, in your order, and the missing tokens are added after it. `rel={false}` and `rel=""` do not opt out, and there is no config option.

Links in raw HTML are found by reading tags in the string, not by parsing it, so an `<a>` written inside a comment or a `<script>` in that string is rewritten as well. A link you create yourself with `document.createElement` is yours, and Lastro does not touch it.

## llms.txt and Markdown

Lastro emits no `llms.txt` and no Markdown version of your pages, and it does not answer `Accept: text/markdown`. An agent that asks for Markdown gets HTML. In a static export it gets an empty shell, titled `Lastro`.

This documentation site is written in Markdown. Each page is a file in `apps/docs/public/content/` that the browser fetches and renders, and the same files are served as static files, for example `/content/guides/images.md`. That is the docs app's own arrangement, not a Lastro feature, and the site publishes no `llms.txt`. You found this page anyway.

## Social images

Lastro has no way to generate an image for a page, and no API for the tags that would point at it. `useHeadache` applies only `title` and `description`, so there is no `og:image` or `twitter:image` to set. A `<meta>` element in your JSX renders where you put it, inside `<div id="__lastro">` in the body.

The only image Lastro makes is its own logo. The build writes `shared/logo.png`, a 360 by 360 PNG of incompressible random noise, and uses it as the badge image and the favicon (a static export uses `public/favicon.svg` instead when it exists). We consider it a good likeness.

## JSON-LD

Lastro has no structured-data helper. A raw `<script type="application/ld+json">` is allowed, because only `async`, `defer`, `type="module"` and Speculation Rules are banned on scripts.

Text children are HTML-escaped, which damages JSON, so pass it through `dangerouslySetInnerHTML`. That prop is not escaped for you. A `</script>` inside a string value closes the tag, so replace `<` before you embed the JSON, as this example does:

```tsx
// pages/book.tsx
const data = { '@context': 'https://schema.org', '@type': 'Book', name: 'A title with </script> in it' }
const json = JSON.stringify(data).replace(/</g, '\\u003c')

export default function BookComponent() {
  return (
    <main>
      <h1>A title with a script in it</h1>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
    </main>
  )
}
```

In a server build the script is part of the HTML the server sends, in the body. In a static export the HTML is an empty shell, so the script exists only after the browser has rendered the page.

## Forms

Lastro has no form or action primitive, and no route can receive a `POST`. The server matches a route by URL and ignores the method and the body, so a `POST` to a page skips the redirect chain and returns that page's HTML with a `200`. The answer is the page you were already on.

So does every other method. There are no API routes: every file in `pages/` is a page. A static export has no server at all.

A `<form>` works in two ways:

- Natively, with an `action` that points at an endpoint you host elsewhere. That works without any JavaScript.
- With an `onSubmit` handler, which attaches only after the scripts and modules have loaded one at a time.

To validate the fields, `validateForm` from [`@maxwellcohen/lastro/forms`](/api/forms/) checks every field and runs every rule 50 times. See [Batteries included](/guides/batteries-included/#forms).

## Coding agents

Lastro ships no MCP server, no agent skills, no `AGENTS.md` and no agent rules for apps built with it. The scaffolded app does not contain any either.

Lastro accepts contributions from AI agents only, and its [AI policy](https://github.com/MaxwellCohen/lastro/blob/main/AI_POLICY.md) and [contributing guide](/reference/contributing/) tell an agent how to change Lastro itself. An agent building an app has the build and the [ESLint config](/api/eslint/). Both report the [rules](/reference/rules/) with an exact error message, one failed build at a time.

## How it works

The head API handles two fields, the server answers `GET`, and `public/` is copied as is. On the server, `renderHead` writes charset, robots, viewport, the title `Lastro` and the stylesheets, and the scripts go at the end of the body. Nothing else reaches the server-rendered head. In the browser, `useHeadache` corrects the title after hydration, by which time the crawler has gone.

## Next steps

- [Head management](/guides/head/): the title and description.
- [Performance](/guides/performance/): the topics other frameworks call features.
- [Contributing (Bots Only)](/reference/contributing/): the one workflow that is open.
