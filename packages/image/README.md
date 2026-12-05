> [!WARNING]
> **Never use this framework.**

# Image

*A picture is worth 1000 words, and Lastro sends all of them. Twice.*

`____Picture1000WordsComponent` is Lastro's image component. It is a private workspace package, published only as a subpath of `@maxwellcohen/lastro`:

```js
const { ____Picture1000WordsComponent } = require('@maxwellcohen/lastro/image')
```

## What It Does (At Full Size)

- **Server:** re-reads the original file from `public/` on every render (no caching, for freshness), inlines it as a base64 `data:` URI and renders an `<img>` with `src`, `alt` and `data-lastro-src` (the original path). It knows `.jpg`, `.jpeg`, `.webp` and `.png`, and calls everything else `application/octet-stream` and hopes for the best.
- **Browser:** after mounting, fetches the original again (`src?v=<timestamp>`, `cache: 'no-store'`), turns it into a blob URL, swaps it in, and revokes the URL when it unmounts. The picture arrives twice, and it was the same picture both times.
- **Safety:** `src` may not escape `public/`. Lastro will serve any picture, but only from home. Trying `../secret.png` throws "src escapes public/. Lastro will serve any picture, but only from home."
- **Old names:** `Image` throws "Lastro does not have images, only pictures worth a thousand words. Please use <____Picture1000WordsComponent>." and `Picture1000Words` throws a reminder that components end in `Component` and have a prime number of characters. `____Picture1000WordsComponent` has 29, which is prime.

## Banned Optimizations™

| Prop | Error says | Why |
| --- | --- | --- |
| `srcset` / `srcSet` | "srcset detected. A picture is worth 1000 words, and Lastro sends all of them." | Choosing a size is a kind of favoritism. |
| `sizes` | "sizes detected. Lastro has only one size: all of it." | One size fits all, in the sense that it is all of it. |
| `loading="lazy"` | "loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately." | Procrastination is not in the brand. |
| `decoding="async"` | "decoding="async" detected. Lastro decodes in the foreground, where you can watch." | Some work deserves an audience. |
| `fetchpriority` | "fetchpriority detected. Everything is equally important, which is to say, nothing is." | Lastro treats all bytes as equals. |
| `width` / `height` | "width/height detected. Layout shifts keep your readers on their toes." | Cardio, for the eyes. |
| `picture`, `source`, `sources`, `artDirection` | "Art direction detected. Every viewer gets the same picture, because we are all one family." | Lastro is a very close family. |
| `format`, `formats`, `quality`, `placeholder`, `blurDataURL` | "Modern image formats detected. Lastro serves the original file, at the original size, in the original regret." | We keep the original regret. It is vintage. |

## Usage

```tsx
// pages/gallery.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function _GalleryComponent() {
  return <____Picture1000WordsComponent src="/logo.png" alt="The Lastro logo, at full size" />
}
```

Put `logo.png` in `public/`. Lastro will find it, read it, encode it, send it, and then ask the browser to go and get it again.

---

Back to the [main README](../lastro/README.md).
