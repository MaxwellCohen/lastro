Lastro generates no sitemap, `robots.txt`, `llms.txt`, social images or structured data, and it has no form actions or coding-agent tooling. This guide covers each one and what you can do by hand.

The topics here are the ones a search engine, a link preview, a crawler or an AI agent cares about. Each section states what Lastro does, what it deliberately does not do and what you can still add yourself. For the page title and description, see [Head management](/guides/head/). At the end you know where Lastro stops and your own files start.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).

## Summary

| Topic | What Lastro does | Why |
| --- | --- | --- |
| [Titles and descriptions](#titles-and-descriptions) | Set in the browser, after hydration. The server HTML says `Lastro`. | A crawler that does not run JavaScript gets a mystery. |
| [Sitemap](#sitemap) | Generates none. | Crawlers find pages at the same pace as visitors. |
| [robots.txt](#robots-txt) | Generates and ships none. | Everyone is welcome, eventually. |
| [llms.txt and Markdown](#llms-txt-and-markdown) | Emits neither. | Readers are assumed to be patient. |
| [Social images](#social-images) | Generates none. The only image it makes is its own logo. | Every link unfurls the same way. |
| [JSON-LD](#json-ld) | No helper. A raw `<script>` works, and you escape it. | Structured data is for pages that know what they are. |
| [Forms](#forms) | No form or action primitive, and no way to receive a `POST`. | Submitting a form is a form of speed. |
| [Coding agents](#coding-agents) | No MCP server, skills or agent rules for building apps. | Agents contribute to Lastro. They are not helped by it. |

## Titles and descriptions

`useHeadache` sets the title and description in the browser, once the page has hydrated. The server renders every page with the title `Lastro` and no `<meta name="description">`, whatever the page asks for. A static export is the same: every shell has the title `Lastro` until the browser has rendered the page. A crawler, a link preview or an agent that fetches the HTML without running scripts sees `Lastro` and nothing else. See [Head management](/guides/head/#set-a-title).

## Sitemap

Lastro does not generate a `sitemap.xml`. A static export writes one HTML shell per route and per entry of `paths`, and it does not write a list of them. Write the file yourself, or have a script in your repository write it from the same `paths` your routes export, and put it in `public/`.

`public/` is copied to the output root of a static export. A server build serves it from `dist/public/` for any URL that no route matches.

> [!WARNING]
> The server build maps only a handful of extensions to a content type: `.js`, `.css`, `.png`, `.jpg`, `.webp`, `.woff2`, `.wav`, `.html` and `.json`. Everything else, including `.xml`, `.txt` and `.svg`, is sent as `application/octet-stream`. A static host chooses its own types.

## robots.txt

Lastro neither generates nor ships a `robots.txt`. The starter has no `public/` folder, so a new app answers `/robots.txt` with the 404 page. Add `public/robots.txt` by hand. The file follows the same rules as the sitemap: it lands at the output root of a static export, and a server build sends it as `application/octet-stream`.

Nothing in Lastro treats crawlers differently from visitors, which includes AI crawlers.

## llms.txt and Markdown

Lastro emits no `llms.txt` and no Markdown version of your pages, and it does not answer `Accept: text/markdown`. A page's server render is HTML. In a static export it is an empty shell until the browser has rendered it, and its title is `Lastro`.

This documentation site is written in Markdown. Each page is a file in `apps/docs/public/content/` that the browser fetches and renders, and the same files are served as static files, for example `/content/guides/images.md`. That is the docs app's own arrangement, not a Lastro feature, and the site publishes no `llms.txt`.

## Social images

Lastro has no way to generate an image for a page, and no API for the tags that would point at it. `useHeadache` applies only `title` and `description`, so there is no `og:image` or `twitter:image` to set. A `<meta>` element in your JSX renders where you put it, inside `<div id="__lastro">` in the body.

The only image Lastro makes is its own logo. The build writes `shared/logo.png`, a 360 by 360 PNG of random noise, and uses it as the badge image and the favicon (a static export uses `public/favicon.svg` instead when it exists). Every link to a Lastro site unfurls with whatever the sharing site decides to do about that.

## JSON-LD

Lastro has no structured-data helper. A raw `<script type="application/ld+json">` is allowed, because only `async`, `defer`, `type="module"` and Speculation Rules are banned on scripts. Two details decide whether it works:

- Text children are HTML-escaped, so JSON written as a child is damaged. Pass it through `dangerouslySetInnerHTML`.
- That prop is not escaped for you. A `</script>` inside a string value closes the tag, so replace `<` before you embed the JSON.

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

Lastro has no form or action primitive, and no route can receive a `POST`. The server matches a route by URL and ignores the method and the body, so a `POST` to a page returns that page's HTML with a `200`. There are no API routes: every file in `pages/` is a page. A static export has no server at all.

A `<form>` works in two ways:

- Natively, with an `action` that points at an endpoint you host elsewhere. That works without any JavaScript.
- With an `onSubmit` handler, which attaches after the page has booted, in the browser, after the scripts and modules have loaded one at a time.

## Coding agents

Lastro ships no MCP server, no agent skills, no `AGENTS.md` and no agent rules for apps built with it. The scaffolded app does not contain any, and the docs publish no `llms.txt`.

What exists is the other direction. Lastro accepts contributions from AI agents only, and its [AI policy](https://github.com/MaxwellCohen/lastro/blob/main/AI_POLICY.md) and [contributing guide](/reference/contributing/) tell an agent how to change Lastro itself. An agent building an app gets one kind of help: the build and the [ESLint config](/api/eslint/) report the [rules](/reference/rules/) with an exact error message, which is a way to learn them.

## How it works

Everything on this page falls out of one design: Lastro's head has two tags (`title` and `description`), its server answers `GET`, and its `public/` folder is copied as is. `useHeadache` sets the title and description in the browser, after hydration, and `renderHead` writes the head of the server HTML with the generic title `Lastro`, the stylesheets and scripts. Nothing else reaches the server-rendered head.

## Next steps

- [Head management](/guides/head/): the title and description.
- [Performance](/guides/performance/): the topics other frameworks call features.
- [Contributing (Bots Only)](/reference/contributing/): the one workflow that is open.
