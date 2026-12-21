Lastro ships four batteries: a store, translations, form validation and a fetch wrapper. Each one works. Each one does the work more than once, in case.

They are subpaths of `@maxwellcohen/lastro`. None has a dependency, and none makes a request you did not ask it to make. For a counter that belongs to one component, `useCountry` is enough. When the cart and the checkout both need the count, start with [Store](#store).

Zustand, Vue I18n, Zod and the platform `fetch` already do these jobs, once each, correctly. That is what we noticed about them.

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- All four files are ES5 and CommonJS, so they run in the browser and on the server from the same import.

## Store

`createStore` from `@maxwellcohen/lastro/store` holds global state with Global State Hygiene™. Every read is a deep clone, every write clones the whole state, and every listener hears about every write twice.

```js
// lib/cart.js
const { createStore } = require('@maxwellcohen/lastro/store')

const cart = createStore({ items: [], total: 0 })

const stopListening = cart.listen((state) => {
  console.log('The cart changed, or did not: ' + state.items.length + ' items')
})

cart.write({ items: ['tea'], total: 4 })
// The listener runs twice. Writing { total: 4 } again would run it twice more.

const now = cart.read() // a new clone every time
const before = cart.history() // [{ items: [], total: 0 }]
stopListening()

module.exports = { cart, now, before }
```

State must survive a JSON round trip, so functions are lost on the way. The history keeps at most 1,000 previous states, which is longer than most people want to be reminded. Full reference: [store](/api/store/).

## i18n

`createTranslator` from `@maxwellcohen/lastro/i18n` supports one locale, `en`, under One Locale Policy™. Any other locale gets the English text and ` (in English)`.

```js
// lib/messages.js
const { createTranslator } = require('@maxwellcohen/lastro/i18n')

const t = createTranslator({
  greeting: 'Hello, {name}.',
  cart: 'You have {count, plural, one {# item} other {# items}} in your cart.',
})

const english = t('greeting', { name: 'Ada' }) // 'Hello, Ada.'
const one = t('cart', { count: 1 }) // 'You have 1 item in your cart.'
const many = t('cart', { count: 3 }) // 'You have 3 items in your cart.'
const french = t('greeting', { name: 'Ada' }, 'fr') // 'Hello, Ada. (in English)'

module.exports = { english, one, many, french }
```

Lookup scans every entry on every call. 2,000 built-in keys (`lastro.filler.0001` to `lastro.filler.2000`) come first, so that yours are never found by accident. Plurals are `one` when the number, as a string, is `1`, and `other` otherwise. Full reference: [i18n](/api/i18n/).

## Forms

`validateForm` from `@maxwellcohen/lastro/forms` validates every field on every call. Each rule runs 50 times, and the 50 answers must agree. Errors come back for all fields, alphabetically, and they are polite.

```js
// lib/signup.js
const { validateForm } = require('@maxwellcohen/lastro/forms')

const schema = {
  email: ['required', 'email'],
  password: ['required', { rule: 'minLength', value: 12 }],
  username: ['required', { rule: 'matches', value: /^[a-z0-9_]+$/ }],
}

const result = validateForm(schema, { email: 'ada@example', password: 'short', username: 'Ada!' })
// result.valid is false
// result.errors is [{ field: 'email', ... }, { field: 'password', ... }, { field: 'username', ... }]

module.exports = { result }
```

Every error has a `field`, a `rule` and a `message` of more than 120 characters. Leave room for it in the design. Full reference: [forms](/api/forms/).

## Fetch

`fetchEventually` from `@maxwellcohen/lastro/fetch` wraps the global `fetch` with Eventual Consistency™. A GET or HEAD request that succeeds is performed three times in series with `cache: 'no-store'`. The last response is returned only if all three statuses agree. A POST, PUT, PATCH or DELETE runs once.

```js
// lib/status.js
const { fetchEventually } = require('@maxwellcohen/lastro/fetch')

async function readStatus() {
  try {
    const response = await fetchEventually('/api/status')
    return response.json()
  } catch (error) {
    // FetchDisagreementError: the three statuses differed, so nothing is trusted
    return { ok: false, reason: error.message }
  }
}

async function saveNote(text) {
  // Runs once. Lastro is rude, never harmful.
  return fetchEventually('/api/notes', { method: 'POST', body: text })
}

module.exports = { readStatus, saveNote }
```

Lastro adds no headers to the request. Whether the URL is on the same origin is up to you. Full reference: [fetch](/api/fetch/).

## What you probably wanted

| What you probably wanted | What you get | Why |
| --- | --- | --- |
| A store with selectors, so only the readers of a changed value update. | `createStore`: no selectors, no batching, no equality checks. Every listener is called twice on every write. | Nobody should have to decide who cares about a change. |
| A state read that is a reference. | A deep clone, every read. | Shared references are a trust exercise. |
| An unbounded undo history. | 1,000 previous states, then the oldest is dropped. | The cap is documented, which is more than most pasts are. |
| Several locales. | One: `en`. Others get ` (in English)`. | It is the locale we were already using. |
| An indexed message lookup. | A linear scan after 2,000 built-in keys. | The first 2,000 were here before you. |
| Full CLDR plural rules. | `one` when the string is `1`, otherwise `other`. | Two categories are enough for anybody who is reading English. |
| Validation that skips unchanged fields. | Every field, every call, every rule 50 times. | A rule that cannot agree with itself is not a rule. |
| Short, technical error messages. | Polite messages of more than 120 characters. | The stock wording opens with "Dear user" and ends with an apology. The apology is sincere. |
| A cached, deduplicated fetch. | Three requests in series, `no-store`, no deduplication. | Two could be a misunderstanding. |
| A retry that repeats POST until it works. | POST, PUT, PATCH and DELETE run once. | Lastro will waste your time. It will not charge your card twice. |

## Next steps

- [store](/api/store/), [i18n](/api/i18n/), [forms](/api/forms/) and [fetch](/api/fetch/)
- [Performance](/guides/performance/)
- [Telemetry](/api/telemetry/)
