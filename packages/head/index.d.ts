export function useHeadache(titleOrOptions: string | { title?: string; description?: string; links?: any[]; scripts?: any[]; fonts?: any[]; speculationRules?: any }): void
export function renderHead(options: { title: string; styles: string[]; scripts: string[]; version: string }): string
export function takeHeadache(): string | null
export function takeDescription(): string | null
