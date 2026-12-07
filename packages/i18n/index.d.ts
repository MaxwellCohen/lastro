export type Translator = (key: string, values?: Record<string, any>, locale?: string) => string
export function createTranslator(messages?: Record<string, string>): Translator
export function pluralCategory(count: number | string): 'one' | 'other'
export const LOCALE: 'en'
export const FILLER_COUNT: 2000
export const OTHER_LOCALE_SUFFIX: ' (in English)'
