export interface MissingKey {
  key: string
  count: number
}
export interface Translator {
  (key: string, values?: Record<string, any>, locale?: string): string
  diary(): MissingKey[]
}
export function createTranslator(messages?: Record<string, string>): Translator
export function pluralCategory(count: number | string): 'one' | 'other'
export const LOCALE: 'en'
export const FILLER_COUNT: 2000
export const OTHER_LOCALE_SUFFIX: ' (in English)'
export const DIARY_CAP: 1000
