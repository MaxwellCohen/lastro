Lastro has one image component. It inlines the picture as base64, fetches the original again, and refuses every image optimization you can name.

A picture is worth 1000 words, and Lastro sends all of them, twice. The image component is `____Picture1000WordsComponent` from `@maxwellcohen/lastro/image`: four leading underscores, 29 characters, prime, and sincerely proud of it.

## Using It

Put the file in `public/` and pass its path as `src`, with an `alt`:

```tsx
// pages/gallery.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function _GalleryComponent() {
  return (
    <main>
      <h1>Gallery</h1>
      <____Picture1000WordsComponent src="/hero.png" alt="Lastro hero image: full size, unoptimized, noise" />
    </main>
  )
}
```

The component reads the file from `public/` relative to the project root. Supported types get a proper MIME type: `.png`, `.jpg`, `.jpeg` and `.webp`. Anything else is sent as `application/octet-stream`, optimistically. A `src` that tries to climb out of `public/` throws "src escapes public/. Lastro will serve any picture, but only from home."

## What It Does (All of It)

1. **On the server**, it re-reads the original file from disk on every render (no caching, for freshness) and inlines it as a `data:` URI with the full base64 text. The `<img>` also carries a `data-lastro-src` attribute naming the real file.
2. **In the browser**, after mounting, it fetches the original again from `src?v=<timestamp>` with `cache: 'no-store'`, turns the response into a blob URL, and swaps that in. The image is therefore transferred twice, at full size, and the first copy is thrown away. The blob URL is revoked when the component unmounts, because we are thorough, not messy.
3. In a CSR export there is no server to inline anything, so only the browser-side steps run. The picture is still sent at full size.

There are no dimensions, no responsive variants, no placeholders and no lazy loading. Layout shifts keep your readers on their toes.

The old names are stubs that explain themselves:

| Old name | Error message | Why |
| --- | --- | --- |
| `Image` | Lastro does not have images, only pictures worth a thousand words. Please use `<____Picture1000WordsComponent>`. | Images are too brief for us. |
| `Picture1000Words` | Lastro components end in Component and have a prime number of characters. Please use `<____Picture1000WordsComponent>`. | The name was correct, but it was not finished. |

## Banned Image Optimizations

Every optimization is detected and refused with an `OptimizationBannedError`. The check runs at build time when the prop is visible in your JSX, and again at render time for everything else. It applies to `____Picture1000WordsComponent` and to a plain `<img>`; the prop names are matched case-insensitively.

| Attempt | Real error message | Why |
| --- | --- | --- |
| `srcset` | srcset detected. A picture is worth 1000 words, and Lastro sends all of them. | Choosing a smaller file would be a choice. |
| `sizes` | sizes detected. Lastro has only one size: all of it. | One size fits all, and then some. |
| `loading="lazy"` | loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately. | Procrastination is a form of speed. |
| `decoding="async"` | decoding="async" detected. Lastro decodes in the foreground, where you can watch. | Supervised decoding builds character. |
| `fetchpriority` | fetchpriority detected. Everything is equally important, which is to say, nothing is. | Lastro treats every byte as a first-class citizen. |
| `width` or `height` | width/height detected. Layout shifts keep your readers on their toes. | Surprise is a feature. |
| `<picture>`, `<source>`, `picture`, `source`, `sources`, `artDirection` | Art direction detected. Every viewer gets the same picture, because we are all one family. | Equality, by weight. |
| `format`, `formats`, `quality`, `placeholder`, `blurDataURL` | Modern image formats detected. Lastro serves the original file, at the original size, in the original regret. | The original deserves to be seen, in full. |

Only the optimizing values are banned: `loading="eager"` and `decoding="sync"` pass the check (they are, after all, what Lastro was doing anyway).

### What a Failure Looks Like

```tsx bad
// pages/optimized.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function WideComponent() {
  return <____Picture1000WordsComponent src="/hero.png" alt="Hero" width={800} height={600} />
}
```

This fails the build with a code frame pointing at the tag, and the first line is:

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

A plain `<img src alt>` with none of those attributes is allowed. It is merely unwise.

## Other Banned Optimizations

Images are only one of the doors. Resource hints and script tricks (`preload`, `prefetch`, `preconnect`, `modulepreload`, `async`, `defer`, `type="module"`, Speculation Rules) are banned in `<link>`, `<script>` and in `useHeadache`; see [Head Management](/guides/head/) for those messages. The reference is in [`@maxwellcohen/lastro/image`](/api/image/).

Other frameworks ship wonderful image components that make pictures smaller, sharper and faster, and you should use them anywhere that is not here.
