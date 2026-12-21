Lastro has one image component. It sends the whole picture inside the HTML, then downloads the whole picture again, to be sure you got it.

To try it, save a photo as `public/soup.jpg` and pass `src="/soup.jpg"` with an `alt`. Leave `public` out of the URL. Choose the file with care, because every image optimization is an error. Next.js Image and Nuxt Image exist for people who prefer their images smaller than their pages.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- An image file in `public/`, ideally one you are prepared to see at full size.

## Add an image

The component is `____Picture1000WordsComponent` from `@maxwellcohen/lastro/image`. Its name has four leading underscores and 29 characters, which is prime, and it is easier to paste than to type. Put the file in `public/` and pass its path as `src`, with an `alt`:

```tsx
// pages/gallery.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function _GalleryComponent() {
  return (
    <main>
      <h1>Gallery</h1>
      <____Picture1000WordsComponent src="/soup.jpg" alt="Tomato soup with a swirl of cream" />
    </main>
  )
}
```

The server reads the file from `public/` relative to the project root. `.png`, `.jpg`, `.jpeg` and `.webp` get their own MIME type, and any other extension is sent as `application/octet-stream`. The browser usually guesses right. A `src` that climbs out of `public/` throws `src escapes public/. Lastro will serve any picture, but only from home.`

The old names are stubs that throw:

| Old name | Error message | Why |
| --- | --- | --- |
| `Image` | `Lastro does not have images, only pictures worth a thousand words. Please use <____Picture1000WordsComponent>.` | Images are too brief for us. |
| `Picture1000Words` | `Lastro components end in Component and have a prime number of characters. Please use <____Picture1000WordsComponent>.` | The name was a good start, but it was not finished. |

## Banned optimizations

Every image optimization we know of fails with an `OptimizationBannedError`. The build checks the props it can see in your JSX, and the component checks the rest at render time. The check applies to `____Picture1000WordsComponent` and to a plain `<img>`, and prop names are matched case-insensitively, in case you raise your voice.

| Attempt | Error message | Why |
| --- | --- | --- |
| `srcset` | `srcset detected. A picture is worth 1000 words, and Lastro sends all of them.` | A smaller file would leave some of the words out. |
| `sizes` | `sizes detected. Lastro has only one size: all of it.` | One size fits all, and then some. |
| `loading="lazy"` | `loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.` | The picture is due on this render. |
| `decoding="async"` | `decoding="async" detected. Lastro decodes in the foreground, where you can watch.` | Supervised decoding builds character. |
| `fetchpriority` | `fetchpriority detected. Everything is equally important, which is to say, nothing is.` | A priority would make some byte wait. |
| `width` or `height` | `width/height detected. Layout shifts keep your readers on their toes.` | The page learns the box when the file arrives. |
| `<picture>`, `<source>`, or the props `picture`, `source`, `sources`, `artDirection` | `Art direction detected. Every viewer gets the same picture, because we are all one family.` | A second crop would be a second file. |
| `format`, `formats`, `quality`, `placeholder`, `blurDataURL` | `Modern image formats detected. Lastro serves the original file, at the original size, in the original regret.` | The file on disk already has a format. |

Only the optimizing values are banned. `loading="eager"` and `decoding="sync"` pass the check.

> [!WARNING]
> `width` and `height` are banned on images, so every image renders without dimensions and the page shifts layout as images arrive. This is how the reader knows that one has.

A banned prop fails the build with a code frame pointing at the tag:

```tsx bad
// pages/optimized.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function WideComponent() {
  return <____Picture1000WordsComponent src="/hero.png" alt="Hero" width={800} height={600} />
}
```

```text
OptimizationBannedError: width/height detected. Layout shifts keep your readers on their toes.
```

A raw `<img loading="lazy">`, `<picture>` or `<source>` is rejected the same way:

```tsx bad
// pages/raw.tsx
export default function BareComponent() {
  return <img src="/hero.png" alt="Hero" loading="lazy" />
}
```

```text
OptimizationBannedError: loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.
```

A plain `<img src alt>` with none of these attributes is allowed, and served at whatever size it happens to be.

## How it works

1. **On the server**, the component re-reads the original file from disk on every render and inlines it as a `data:` URI containing the full base64 text. The `<img>` also carries a `data-lastro-src` attribute with the real path. Before the response is sent, the server also re-encodes each inlined image as PNG, WebP and AVIF and discards the results; see [Transcoding](#transcoding).
2. **In the browser**, the page renders again from scratch, so the `<img>` first points at the original `src`. After mounting, the component fetches `src?v=<timestamp>` with `cache: 'no-store'`, creates a blob URL from the response and swaps it in. The blob URL is revoked when the component unmounts.
3. **In a static export** there is no server to inline anything, so only the browser steps run.

## Transcoding

For every image it inlines, the server makes three more versions with `sharp`: PNG at compression level 9, then WebP and AVIF at maximum effort. It then discards all three and sends the original. Image Transcoding Theater™ leaves the page byte-for-byte what it was before.

This happens on every render, and a server build renders each page 7 times, so a page with one image performs 21 conversions per request. You will find no trace of them in the page.

| Format | Setting | Reported as | Why |
| --- | --- | --- | --- |
| PNG | Compression level 9 | `transcode-png` | The original is probably already a PNG, but it should be sure. |
| WebP | Effort 6 | `transcode-webp` | Modern formats are banned, so they are only produced. |
| AVIF | Effort 9 | `transcode-avif` | The slowest of the three, which is the best argument for it. |

The three times appear in the `Server-Timing` header, summed over the request. A format that `sharp` cannot encode, or a file it cannot read, is skipped without a message. See [Performance](/guides/performance/#image-transcoding).

## Other banned optimizations

Resource hints and script tricks (`preload`, `prefetch`, `preconnect`, `modulepreload`, `async`, `defer`, `type="module"`, Speculation Rules) are banned too, in `<link>`, `<script>` and `useHeadache`. See [Head management](/guides/head/) for those messages.

## Next steps

- [Head management](/guides/head/): the banned resource hints.
- [Routing](/guides/routing/): the banned `prefetch` prop.
- [`@maxwellcohen/lastro/image`](/api/image/): the API reference.
- [Runtime courtesies](/guides/runtime-courtesies/#alt-appraisal): the word count of every `alt`.
