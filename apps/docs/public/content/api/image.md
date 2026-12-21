Lastro's one image component, and all of its props. For `public/pie.jpg`, render `<____Picture1000WordsComponent src="/pie.jpg" alt="Cherry pie on a cooling rack" />`. The four underscores belong to the component. The cooling rack belongs to whoever has to download the original photo.

```ts
import { ____Picture1000WordsComponent } from '@maxwellcohen/lastro/image'
```

One image component. It serves the original file at its original size, with no responsive sources, no lazy loading and no format conversion. Resizing a file implies the author got it wrong the first time. For a walkthrough, see [Images](/guides/images/).

The `exports` map resolves this subpath to `pkg/image/client.js` for the `browser` condition and to `pkg/image/index.js` for `require`.

## Exports

### `____Picture1000WordsComponent`

```ts
function ____Picture1000WordsComponent(props: { src: string; alt?: string }): VNode
```

| Name | Type | Description |
| --- | --- | --- |
| `src` | `string` | Path of an image under the app's `public/` directory, such as `/cat.png`. |
| `alt` | `string` | Alternative text. Passed to the `<img>` element. |

**Returns** an `<img>` element with `src`, `alt` and a `data-lastro-src` attribute that holds the original `src`.

**Behavior.**
- On the server, the component reads the file from `<cwd>/public/<src>` with `readFileSync` on every render and inlines it as a base64 `data:` URL. There is no caching, so the file is read again for each visitor, as if the disk might have changed its mind. The MIME type comes from the extension: `.jpg` and `.jpeg` are `image/jpeg`, `.webp` is `image/webp`, `.png` is `image/png`. Any other extension is `application/octet-stream`.
- Alt Appraisal™: every render counts the words in `alt` (runs of whitespace separate words) and logs one `console.info` line, `Lastro: alt text appraised at <n> words. It is noted.` (`1 word. It is a start.` for one word). It is never a warning, whatever the alt, and the output does not change. An empty or whitespace-only `alt`, which marks a decorative image, and a missing `alt` are respected silently. At most 100 lines per page load, or per server process. See [Runtime courtesies](/guides/runtime-courtesies/#alt-appraisal).
- In the browser, the component first renders the original `src`. After mounting, `useCause` downloads the image again with `fetch(src + '?v=' + Date.now(), { cache: 'no-store' })`, converts it to a blob URL and re-renders with that URL. The blob URL is revoked when the effect's cleanup runs. This happens for every image on every page load, in case the bytes aged in transit.

**Throws**
- `OptimizationBannedError` for a banned prop. See the table below.
- `src escapes public/. Lastro will serve any picture, but only from home.` (server) when `src` resolves outside `public/`.
- A Node `ENOENT` error (server) when the file does not exist.

Props that throw `OptimizationBannedError`, checked case-insensitively:

| Prop | Message | Why |
| --- | --- | --- |
| `srcset` | `srcset detected. A picture is worth 1000 words, and Lastro sends all of them.` | Sending fewer bytes would require an opinion about the user's screen. |
| `sizes` | `sizes detected. Lastro has only one size: all of it.` | The viewport can adjust to the file. |
| `loading="lazy"` | `loading="lazy" detected. Lastro does not postpone work. It simply does all of it, immediately.` | Procrastination is a form of speed. |
| `decoding="async"` | `decoding="async" detected. Lastro decodes in the foreground, where you can watch.` | Supervised decoding builds character. |
| `fetchpriority` | `fetchpriority detected. Everything is equally important, which is to say, nothing is.` | If one image goes first, the others will notice. |
| `width`, `height` | `width/height detected. Layout shifts keep your readers on their toes.` | No space is reserved, so the paragraph below learns to dodge. |
| `picture`, `source`, `sources`, `artDirection` | `Art direction detected. Every viewer gets the same picture, because we are all one family.` | Art direction suggests the desktop crop was negotiable. |
| `format`, `formats`, `quality`, `placeholder`, `blurDataURL` | `Modern image formats detected. Lastro serves the original file, at the original size, in the original regret.` | The author worked hard on that file size. |

> [!WARNING]
> `width` and `height` are always rejected, so images have no intrinsic size until they load, and the page shifts when they do.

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
| `Image` | `____Picture1000WordsComponent` | `Lastro does not have images, only pictures worth a thousand words. Please use <____Picture1000WordsComponent>.` | Five letters is far too short to be worth a thousand words. |
| `Picture1000Words` | `____Picture1000WordsComponent` | `Lastro components end in Component and have a prime number of characters. Please use <____Picture1000WordsComponent>.` | The name was correct, but it was not finished. |

## See also

- [Images](/guides/images/)
- [Internals: bans, naming, natives](/api/internals/)
- [Rules](/reference/rules/)
