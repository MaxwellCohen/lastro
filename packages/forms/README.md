> [!WARNING]
> **Never use this framework.**

# Forms

Validation with Redundant Verification™. Every field is validated on every call, every rule runs 50 times, and the 50 answers must agree. Errors for all fields come back alphabetically, and they are polite.

This is a private workspace package. It is published only as part of `@maxwellcohen/lastro`, as the `@maxwellcohen/lastro/forms` subpath.

```js
const { validateForm } = require('@maxwellcohen/lastro/forms')
```

## Exports

| Export | Description | Why |
| --- | --- | --- |
| `validateForm(schema, values?)` | Returns `{ valid, errors }`. Each error is `{ field, rule, message }`. Rules: `required`, `email`, `minLength`, `maxLength`, `matches`, or your own function. | Nothing is skipped, least of all the fields that did not change. |
| `secondReader(schema, values?)` | Second Reader™. A separate, plain implementation. `validateForm` runs it after the first reader, compares the results and throws a `SecondReaderError` if they differ. | A form should be read twice. |
| `rules` | The five built-in rules as plain check functions, run once. | For people who trust a single answer. |
| `RUNS` | `50`. | A rule that cannot agree with itself is not a rule. |
| `EMAIL_PATTERN` | The email expression: long, correct enough, linear in the input length. | A 10,000-character input is rejected quickly and politely. |

## Example

```js
const { validateForm } = require('@maxwellcohen/lastro/forms')

const { valid, errors } = validateForm({ email: ['required', 'email'] }, { email: 'nope' })
console.log(valid, errors[0].field) // false email
```

## Documentation

Full reference: [Forms API](https://maxwellcohen.github.io/lastro/api/forms/).

Back to the [main README](../lastro/README.md).
