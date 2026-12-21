Form validation that asks every rule fifty times. Pass rules first and values second. For example, `validateForm({ email: 'email' }, { email: 'nope' }).valid` returns `false`. Show the error next to the field. The user only needs to hear it once, even if the validator needed fifty goes.

```ts
import { validateForm } from '@maxwellcohen/lastro/forms'
```

Validation with Redundant Verification™. Every field is validated on every call, with no dirty tracking. Every rule runs 50 times, and the 50 answers must agree. Errors come back for all fields, alphabetically, including fields you did not ask about.

The `exports` map resolves this subpath to `pkg/forms/index.js` for both the `browser` and `require` conditions. The file is ES5 and has no dependencies.

Validation makes no network requests, starts no timers and touches no DOM. It never checks for `prefers-reduced-motion`, a hidden tab, a non-TTY, `CI` or a static export, so none of them gets a discount. The cost is bounded: fields times rules times 50 calls, on every call, valid or not. We did not say it was low.

## Exports

### `validateForm`

```ts
function validateForm(schema: Record<string, FormRule | FormRule[]>, values?: Record<string, any>): FormResult

type FormRule =
  | 'required'
  | 'email'
  | { rule: 'required' | 'email' }
  | { rule: 'minLength' | 'maxLength'; value: number }
  | { rule: 'matches'; value: RegExp | string }
  | ((value: any, values: Record<string, any>) => true | false | string)

interface FormResult {
  valid: boolean
  errors: Array<{ field: string; rule: string; message: string }>
}
```

| Name | Type | Description |
| --- | --- | --- |
| `schema` | `object` | Field names mapped to one rule or an array of rules. |
| `values` | `object` | The values to check. Defaults to `{}`. A field missing from `values` is checked as `undefined`. Keys in `values` that are not in `schema` are ignored. |

**Rules.** A rule is a built-in name, an object with a `rule` name and a `value`, or a function.

| Rule | Passes when | Why |
| --- | --- | --- |
| `required` | The value is not `undefined`, `null`, an empty or whitespace-only string, or an empty array. `0` and `false` pass. | Absence deserves a polite word. |
| `email` | The value matches `EMAIL_PATTERN` and is at most 254 characters, with at most 64 before the `@`. | Long, correct enough and linear. |
| `{ rule: 'minLength', value: n }` | `String(value).length >= n`. | The rule counts the characters. It has not read them. |
| `{ rule: 'maxLength', value: n }` | `String(value).length <= n`. | Everything has a limit, even politeness. |
| `{ rule: 'matches', value: pattern }` | The pattern matches. A string is turned into a `RegExp`. A `g` or `y` flag is harmless: the match always starts from index 0. | The last match is forgotten before the next one is looked for. |
| a function | It returns `true`. A string is the error message. Anything else fails with the generic message. The function receives the field value and all values. | Your rule, our patience. |

Every rule except `required` passes on an empty value (`undefined`, `null`, a blank string or an empty array). Add `required` if you mean it.

**Behavior.**
- Fields are visited in alphabetical order, compared by code unit (`B` before `a`, `_x` after `Z`). Rules within a field run in the order given.
- Each rule runs 50 times. If any run answers differently from the first (compared with `===`), `validateForm` throws and reports the rule, the field and the first run that disagreed. A rule that cannot agree with itself is not a rule, and 49 agreements do not outvote one disagreement.
- Every failing rule produces one error. A field can have several.
- Built-in messages begin with `Dear user, we would be most grateful if the field "<field>" ` and end with `Thank you for your patience, and we are sorry for the inconvenience.` Each is more than 120 characters. A function rule that fails without a message gets `Dear user, we regret to inform you that the field "<field>" did not satisfy the rule "<name>".` plus the same ending, where the name is the function's name or `custom`.

**Returns** `{ valid, errors }`. `valid` is `true` when `errors` is empty. Each error is `{ field, rule, message }`.

**Errors.** Throws when `schema` is not an object, when a rule name is unknown, when `minLength` or `maxLength` has no numeric `value`, when `matches` has no `RegExp` or string `value`, and when a rule gives different answers across its 50 runs.

```ts
validateForm({ email: ['required', 'email'] }, { email: 'nope' })
// { valid: false, errors: [{ field: 'email', rule: 'email', message: 'Dear user, we would be most grateful if the field "email" could contain ...' }] }
```

### `secondReader`

```ts
function secondReader(schema: Record<string, FormRule | FormRule[]>, values?: Record<string, any>): FormResult
```

The second implementation behind `validateForm` (Second Reader™). It is separate and plain: it walks an email address character by character with no regular expression, asks each rule once, and shares nothing with `rules` or the 50 runs. It reuses only the wording of the messages. It does not check the schema: `validateForm` has the first reader do that, and it throws the errors listed above. The two have been introduced only so that they can disagree.

`validateForm` calls both readers on every call and compares the two results, field by field, rule by rule and message by message. A custom rule is not called again: the second reader takes the answer that the first reader got from it. When the results differ, `validateForm` throws an `Error` named `SecondReaderError`:

```text
Second Reader(TM) disagreement: the two readers of validateForm did not produce the same result (first: valid=true, 0 errors; second: valid=false, 1 errors). This is a bug in Lastro, not in your form.
```

```ts
secondReader({ email: 'email' }, { email: 'nope' }).valid // false
```

### `rules`

```ts
const rules: {
  required(value: any): boolean
  email(value: any): boolean
  minLength(value: any, min: number): boolean
  maxLength(value: any, max: number): boolean
  matches(value: any, pattern: RegExp | string): boolean
}
```

The built-in rules as plain check functions. They run once per call, with none of the repetition that `validateForm` adds. They return a boolean, and the empty-value behavior is the same as above. Calling them directly is the fast path, which is why the docs mention it quietly.

### `RUNS`

```ts
const RUNS: 50
```

How many times `validateForm` runs each rule.

### `EMAIL_PATTERN`

```ts
const EMAIL_PATTERN: RegExp
```

The expression behind `email`: an address with a local part of ordinary characters, an `@`, and two or more dot-separated labels of 1 to 63 letters, digits and inner hyphens. Every quantifier is bounded or next to a character that cannot match it, so there is no nested repetition and no catastrophic backtracking. A 10,000-character input is rejected in well under a millisecond, the only fast thing on this page. It does not accept quoted local parts, comments or IP-literal domains.

## Removed APIs

None.

## See also

- [Batteries included](/guides/batteries-included/)
- [thoroughness](/api/thoroughness/)
