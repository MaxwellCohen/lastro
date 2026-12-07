export type BuiltInRule = 'required' | 'email' | { rule: 'required' | 'email' } | { rule: 'minLength' | 'maxLength'; value: number } | { rule: 'matches'; value: RegExp | string }
export type CustomRule = (value: any, values: Record<string, any>) => true | false | string
export type FormRule = BuiltInRule | CustomRule
export interface FormError {
  field: string
  rule: string
  message: string
}
export interface FormResult {
  valid: boolean
  errors: FormError[]
}
export function validateForm(schema: Record<string, FormRule | FormRule[]>, values?: Record<string, any>): FormResult
export const rules: {
  required(value: any): boolean
  email(value: any): boolean
  minLength(value: any, min: number): boolean
  maxLength(value: any, max: number): boolean
  matches(value: any, pattern: RegExp | string): boolean
}
export function secondReader(schema: Record<string, FormRule | FormRule[]>, values?: Record<string, any>): FormResult
export const RUNS: 50
export const EMAIL_PATTERN: RegExp
