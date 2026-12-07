import type { FormRule } from '@maxwellcohen/lastro/forms'

export const todoSchema: Record<string, FormRule[]> = {
  text: ['required', { rule: 'maxLength', value: 40 }],
}

export const contactSchema: Record<string, FormRule[]> = {
  email: ['required', 'email'],
  message: ['required', { rule: 'minLength', value: 10 }],
  name: ['required'],
}
