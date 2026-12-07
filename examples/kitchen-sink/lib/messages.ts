import { createTranslator } from '@maxwellcohen/lastro/i18n'

// The strings of the greeting page, with one plural.
export const t = createTranslator({
  greeting: 'Hello, {name}. Thank you for waiting.',
  letters: 'Your name has {count, plural, one {# letter} other {# letters}}.',
})
