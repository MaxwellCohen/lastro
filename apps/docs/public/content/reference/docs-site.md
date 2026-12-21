The docs site is a Lastro app, rendered only in the browser, and it lives under the same rules as yours. This page lists what it does besides show you Markdown, what each feature costs, and why we felt it was needed. Content, search, links, the keyboard and both themes work throughout.

To try it, press `/`, type `useCountry` and open a result. You have now used a Lastro app to learn how to write a Lastro app. If it took a moment, you have also read the [performance guide](/guides/performance/).

## At a glance

| Feature | Where | Cost | Why |
| --- | --- | --- | --- |
| [Reading Time Estimates™](#reading-time-estimates) | Under every title | One DOM text read per render | You should know what you are getting into. |
| [Helpfulness Poll™](#helpfulness-poll) | End of every page | None. Nothing is sent or stored | Feedback is welcome. It just has nowhere to go. |
| [Thorough Search™](#thorough-search) | The search dialog | Every document read on every keystroke | The documents may have changed while you were typing. |
| [Breadcrumb Sincerity™](#breadcrumb-sincerity) | Above every title | None | A trail should start where you actually are. |
| [Last Updated Honesty™](#last-updated-honesty) | Page footer | One clock read per render | It is the one date on the page we can vouch for. |
| [Table of Contents Completeness™](#table-of-contents-completeness) | Under "On this page" | Five DOM queries per render | The list has the headings. The paragraphs asked to be mentioned. |
| [Print Stylesheet™](#print-stylesheet) | Printing any page | None on screen | The screen theme does not survive the printer. |
| [404 Directory™](#404-directory) | The not-found page | One sort of the page list | You came here for a page. Here are all of them. |
| [Waiting Room™](#waiting-room) | The loading screen, before the app has rendered | One file read per page, at build time | The page should be readable while it loads. |

## Reading Time Estimates

Each page shows an estimate under its title, for example `Estimated reading time: 47 minutes. Lastro reads carefully.`

| Setting | Value |
| --- | --- |
| Reading speed | 40 words per minute |
| Rounding | Up, to a whole minute |
| Minimum | 1 minute |
| What is counted | The text of the page body, including code blocks and tables. The title, breadcrumb, poll and footer are not counted |
| When | After every render, measured from the DOM, never from the markdown source |
| Before the first measurement | `Estimated reading time: calculating. Lastro reads carefully.` |

The estimate is the same for everyone. It does not know how fast you read, and it is too polite to ask.

## Helpfulness Poll

The bottom of each page asks `Was this page helpful?` with two buttons: `Yes` and `Yes, slowly`. Either answer shows one thank-you sentence in place. There is no `No`. Approval has held at 100% since launch, or would have, if anyone were counting.

| Behaviour | Value |
| --- | --- |
| Network requests | None |
| Storage | None. Not `localStorage`, not cookies, not the URL |
| Lifetime of an answer | The current tab, until you reload or leave the page |
| Per page | Answers do not carry over. Each page asks again |
| Changing your mind | Allowed. The latest button replaces the sentence |
| Screen readers | The sentence sits in a `role="status"` region. The pressed button has `aria-pressed="true"` |
| Small print | `Your answer was not sent anywhere.` It is always shown, and it is true |

## Thorough Search

Press `/` or `Ctrl+K` (`Cmd+K` on macOS), or use the Search button. The search reads the whole index on every keystroke, because the index may have changed its mind.

| Setting | Value |
| --- | --- |
| Index | `search-index.json`, fetched once, on the first search. The documents are kept. No result is |
| Debounce | None. Every keystroke searches |
| Cached results | None. Every search starts from the first document |
| Method | A linear scan over every document: lower-case, then count each term in the title, the headings and the text |
| Score | Each match in a title counts 10, in a heading 4, in the text 1. A page that contains every term counts double |
| Matching | Substring, so `font` finds `fonts` and `preload` finds `Preloading` |
| Results shown | At most 8 |
| Counted matches | At most 1000 per field and term, so a pathological query cannot read forever |
| Footer | `Scanned N documents in X ms. Nothing was cached.` The time is measured with `performance.now()` around the scan |
| Forbidden term | The S-word is answered with a joke and is never looked up, stored or shown |
| Keys | `Enter` opens the first result. `Escape` closes the dialog |

On a laptop the scan of the whole index takes well under 10 ms. This is faster than we would like. The footer shows the real number every time, and we have to live with it.

## Breadcrumb Sincerity

Every page has a breadcrumb trail above the title, marked `aria-label="Breadcrumb"`. Most trails start at the home page. This one starts two levels earlier, for context.

| Item | Link | Why |
| --- | --- | --- |
| The Internet | No | It is where this page is. It has no address worth linking |
| Your Computer | No | It is where this page is actually rendered |
| Lastro docs | Yes, to the home page | The first ancestor that exists |
| Section, for example Guides | Yes, to the first page of the section | Sections have no page of their own |
| Page title | No. Marked `aria-current="page"` | You are here |

The home page ends at `Lastro docs`, which is the current page. The not-found page ends at its own title.

## Last Updated Honesty

The page footer says `Last rendered: 2026-12-07 12:34:56.789 UTC. It will be rendered again.` It does not say when the page was last edited, or whether it is still true.

| Setting | Value |
| --- | --- |
| Precision | One millisecond |
| Time zone | UTC |
| Updated | After every render of the page, including navigation, opening the search dialog and answering the poll |
| Timer | None. A page that is not rendered is not updated |
| Stored or sent | Neither |

## Table of Contents Completeness

The "On this page" list ends with a sentence such as `This page contains 9 headings, 41 paragraphs, 3 tables and 12 code blocks. All were counted.`

| Count | What is counted | Why |
| --- | --- | --- |
| Headings | `h2` to `h6` in the page body. The title is not counted | These are the entries in the list |
| Paragraphs | `p` in the page body | Prose is most of it |
| Tables | `table` in the page body | We write a lot of them |
| Code blocks | `pre` in the page body | Each one is compiled by `check-examples.cjs` |

The numbers are measured from the DOM after every render. Pages without headings have no list, and so go uncounted. On narrow screens the list is closed until you open it.

## Print Stylesheet

Printing a page produces a plain, black-on-white document, whatever theme is on screen. Paper is the only medium on which these docs load instantly.

| Printed | Hidden | Why |
| --- | --- | --- |
| The page body, in a readable size | The top bar, sidebar, skip link and search dialog | Paper cannot click them |
| The first line: `Printed from the slowest documentation on the web.` | The "On this page" list and the breadcrumb | The page is already in front of you |
| The address after every external link, in brackets | The Helpfulness Poll, the pager and the edit link | Nobody answers a poll on paper |
| Code blocks that wrap, and tables that do not split across pages | The copy buttons, the heading anchors and the Lastro bubble | They do nothing on paper |
| The footer, with the render time | | A printout should say when it happened |

## 404 Directory

Addresses that do not exist show the not-found page. Under `It is one of these. Take your time.` it lists every page of the docs, ordered by title, with a link to each. The list comes from the same page list as the sidebar, so the two cannot disagree. One of them will be the page you wanted.

## Waiting Room

The docs site is a static export, so each page's HTML is a shell until the app has rendered. The Waiting Room™ puts something to read in the shell.

`lastro.config.js` sets [`whileYouWait`](/api/config/#whileyouwait). At build time it reads the page's Markdown file (`public/content/<section>/<slug>.md` with the front matter stripped, or `home.md` for `/`), and the build puts the raw text in the loading screen, in a scrollable region that keyboard users can reach. It can be read before any script has downloaded, and the app replaces it once it has rendered.

If the load stalls, the loading screen stays and says `Still loading, slowly. Lastro has not forgotten you.` Without JavaScript the text reads as ordinary page text, and the page is as fast as it will ever be. See [Performance](/guides/performance/#waiting-room).

## Rules these features obey

| Rule | How |
| --- | --- |
| No data collection | Nothing here reads, stores or sends anything about you. The poll, the search and the clock all stay in the tab |
| Nothing covers content | The footer leaves room for the Lastro bubble. The search dialog closes with `Escape` |
| Keyboard | Every button and link is reachable with Tab. The poll buttons toggle with `Enter` or `Space` |
| Themes | Both themes use the site's colour variables. Print ignores the theme |
| Narrow screens | The breadcrumb wraps, and so does the "Powered by Lastro" badge. At 360 px wide the page does not scroll sideways, and neither does the Waiting Room |
| Naming Conventions™ | Every component is named, reversed and padded as the rules require, and `lastro lint` reports no errors |
| Tests | `scripts/check-site.cjs` runs the reading-time, breadcrumb, footer and search-scan helpers as part of the docs `test` script |

## Next steps

- [Performance](/guides/performance/): the framework features these pages sit beside, and [what Lastro will not do](/guides/performance/#what-lastro-will-not-do).
- [Config options](/api/config/#whileyouwait): `whileYouWait`, which the docs site uses.
- [Writing pages](/guides/writing-pages/): the rules every component in the docs app follows.
- [Kitchen sink](/guides/kitchen-sink/): an example app that uses the framework together.
