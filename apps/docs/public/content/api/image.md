The image component serves your picture at its original size, inlined and uncached. A picture is worth 1000 words, and Lastro sends all of them.

Import from `@maxwellcohen/lastro/image`. Responsive, optimized images are one of the great gifts of modern frameworks, and Next.js and Astro both do them beautifully. Lastro takes the opposite approach, politely. For the walkthrough, see [Images](/guides/images/). The component name has 29 characters, which is prime, and its source file is `tnenopmoCsdroW0001erutciP____.js`.

## Example

```tsx
// pages/gallery.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function _GalleryComponent() {
  return (
    <main>
      <____Picture1000WordsComponent src="/photos/office.jpg" alt="Our office, in full resolution" />
    </main>
  )
}
```

## What gets refused

Optimization props are refused loudly, so nobody ships one by accident:

```tsx bad
// pages/oops.tsx
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'

export default function ___OopsComponent() {
  return <____Picture1000WordsComponent src="/photos/office.jpg" alt="Office" loading="lazy" width={400} />
}
```

That throws an `OptimizationBannedError` with a message about layout shifts keeping your readers on their toes. Put your pictures in `public/`; the component reads from there on every render and refuses to leave the building.

## Exports

### `____Picture1000WordsComponent`

`____Picture1000WordsComponent(props: { src: string; alt: string; [banned: string]: any }): any`

Renders a single `<img>`. Only `src` and `alt` matter. Any of these props throws an `OptimizationBannedError`: `srcset`, `sizes`, `loading="lazy"`, `decoding="async"`, `fetchpriority`, `width`, `height`, art direction (`picture`, `source`, `sources`, `artDirection`) and format or placeholder options (`format`, `formats`, `quality`, `placeholder`, `blurDataURL`).

- **Server:** reads the file from `public/` on every render (no caching, for freshness), base64-encodes it and emits a `data:` URI. The MIME type comes from the extension (`.jpg`, `.jpeg`, `.webp`, `.png`); anything else is `application/octet-stream`. A `src` that escapes `public/` throws.
- **Browser:** after mounting, fetches the full-size original again with a cache-busting query and `no-store`, then swaps it in as a blob URL. The blob URL is revoked on cleanup.
- Both builds add a `data-lastro-src` attribute holding the original path.

Raw `<img>` and `<picture>` in JSX are also cleaned up by the renderer: `srcset`, `sizes`, lazy loading and the like are stripped, and `<picture>` collapses to its fallback image.

**Why:** Every viewer gets the same picture, because we are all one family.

### `Picture1000Words`

Always throws: "Lastro components end in Component and have a prime number of characters. Please use <____Picture1000WordsComponent>." **Why:** We admire the effort, but 16 characters is not prime and it never will be.

### `Image`

Always throws: "Lastro does not have images, only pictures worth a thousand words." **Why:** An image is just a picture that has not been given enough to say.

## Related pages

- [Images](/guides/images/) walks through using it in a real page.
- [Internals](/api/internals/) lists every banned optimization and its error message.
