> [!WARNING]
> **Never use this framework.**

# Lastro docs

The source of <https://maxwellcohen.github.io/lastro/>. The site is built with Lastro itself, as a static client-side export hosted on GitHub Pages. Every page is assembled in the browser.

This is a private workspace app. It is not published.

## Installation

Lastro requires Node `>=26.13.0`. From the repository root:

```sh
pnpm install
```

> [!NOTE]
> npm 12 blocks dependency install scripts by default. Lastro's `postinstall` script (a dependency audit and a compiler warm-up) runs only if you approve it. Lastro works without it, and `lastro doctor` repeats the audit on demand.

## Quick start

```sh
pnpm --filter docs build     # builds the search index, then lastro build --csr --base /lastro/
pnpm --filter docs preview   # lastro preview --base /lastro/ on http://127.0.0.1:4173
pnpm --filter docs dev       # builds the search index, then lastro dev
pnpm --filter docs test      # compile-checks every code example and verifies the API pages against the code
```

`lastro.config.js` sets `render: 'client'` and `base: '/lastro/'`, so `lastro dev` builds the static export and serves it with the preview server on `127.0.0.1:3737`. `$PORT` does not apply in that mode.

## Content

Pages are Markdown files in `public/content/`. `data/pages.ts` lists them, and the sidebar and search read from it.

| Folder | Description | Why |
| --- | --- | --- |
| `public/content/guides/` | Task-oriented guides: getting started, routing, configuration, deploying and more. | Guides are where Lastro explains itself at length. |
| `public/content/api/` | One page per package subpath, plus the CLI, config and internals. | One page per subpath, because every export deserves its own wait. |
| `public/content/reference/` | Rules, benchmarks, FAQ, changelog, alternatives and contributing. | Reference pages hold the rules, which is the part Lastro takes seriously. |

Content is neutral technical writing, and specific benchmark numbers appear only on the Benchmarks page. The docs never print the word "signal" (Lastro renders them, so it would break them), and the search-index step of `pnpm --filter docs build` fails if they do.

## Deployment

The `.github/workflows/docs.yml` workflow builds the site and deploys it to GitHub Pages. Vercel, Cloudflare and Netlify are refused by the host guard. See [Deploying](https://maxwellcohen.github.io/lastro/guides/deploying/).

Back to the [main README](../../README.md).

## License

[MIT](../../LICENSE)
