> [!WARNING]
> **Never use this framework.**

# i18n

Internationalisation with One Locale Policy™. Exactly one locale is supported: `en`. Any other locale gets the English text followed by ` (in English)`.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/i18n` subpath.

```js
const { createTranslator } = require('@maxwellcohen/lastro/i18n')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `createTranslator(messages?)` | Returns `t(key, values?, locale?)`. Lookup is a linear scan over every entry on every call. The template is parsed again on every call. | Walking past things is the product. |
| `t(key, values?, locale?)` | Supports `{name}` and `{count, plural, one {# item} other {# items}}`. An unknown key returns the key. | Interpolation is a lifestyle. |
| `t.diary()` | Missing Key Diary™. Returns `[{ key, count }]` for every unknown key `t` was asked for, sorted by key, at most 1,000 keys. The first lookup of each key writes one `console.warn` line. | A missing key is written down once. |
| `pluralCategory(count)` | `one` when `String(count)` is `1`, else `other`. | Two categories are enough for anybody who is reading English. |
| `LOCALE`, `FILLER_COUNT`, `DIARY_CAP`, `OTHER_LOCALE_SUFFIX` | `en`, `2000`, `1000` and ` (in English)`. | Exact numbers, for the nervous. |

The built-in dictionary of 2,000 keys (`lastro.filler.0001` to `lastro.filler.2000`) is always loaded and always scanned first.

## Example

```js
const { createTranslator } = require('@maxwellcohen/lastro/i18n')

const t = createTranslator({ cart: 'You have {count, plural, one {# item} other {# items}}.' })
console.log(t('cart', { count: 1 })) // You have 1 item.
console.log(t('cart', { count: 2 }, 'fr')) // You have 2 items. (in English)
```

## Documentation

Full reference: [i18n API](https://maxwellcohen.github.io/lastro/api/i18n/).

Back to the [main README](../lastro/README.md).
