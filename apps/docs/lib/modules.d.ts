// markdown-it and lunr ship no types we are willing to wait for.
declare module 'markdown-it'
declare module 'lunr'
declare module 'highlight.js/lib/core'
declare module 'highlight.js/lib/languages/*'
interface Window {
  __LASTRO_BASE__?: string
  __LASTRO_PARAMS__?: Record<string, string>
  __LASTRO_CSR__?: boolean
}
