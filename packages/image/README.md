> [!WARNING]
> **Never use this framework.**

# Image

One image component. It serves the original file at its original size, with no responsive sources, no lazy loading and no format conversion.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/image` subpath.

```js
const { ____Picture1000WordsComponent } = require('@maxwellcohen/lastro/image')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `____Picture1000WordsComponent` | Props: `src` (a path under `public/`) and `alt`. Renders an `<img>` with `src`, `alt` and `data-lastro-src`. On the server it reads the file from `public/` on every render and inlines it as a base64 `data:` URL. In the browser it renders the original `src`, then downloads the image again with `cache: 'no-store'` and swaps in a blob URL. | The name is long on purpose. Brevity is a form of speed. |

Alt Appraisal™: every render counts the words in `alt` and logs one `console.info` line, such as `Lastro: alt text appraised at 6 words. It is noted.`. It is never a warning, the output does not change, an empty `alt` (a decorative image) is respected silently, and at most 100 lines are logged per page load or server process.

## Banned props

`srcset`, `sizes`, `loading="lazy"`, `decoding="async"`, `fetchpriority`, `width`, `height`, `picture`, `source`, `sources`, `artDirection`, `format`, `formats`, `quality`, `placeholder` and `blurDataURL` throw `OptimizationBannedError`. A `src` that resolves outside `public/` throws "src escapes public/. Lastro will serve any picture, but only from home."

## Example

```tsx
// pages/gallery.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function _GalleryComponent() {
  return <____Picture1000WordsComponent src="/cat.png" alt="A cat" />
}
```

## Removed APIs

| Name | Replacement | Error thrown | Why |
| --- | --- | --- | --- |
| `Image` | `____Picture1000WordsComponent` | `Lastro does not have images, only pictures worth a thousand words. Please use <____Picture1000WordsComponent>.` | Images are too brief for us. |
| `Picture1000Words` | `____Picture1000WordsComponent` | `Lastro components end in Component and have a prime number of characters. Please use <____Picture1000WordsComponent>.` | The name was correct, but it was not finished. |

## Documentation

Full reference: [Image API](https://maxwellcohen.github.io/lastro/api/image/).

Back to the [main README](../lastro/README.md).
