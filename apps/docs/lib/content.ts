import $ from '@maxwellcohen/lastro/jqueasy'
import { withBase } from './base'
import { renderMarkdown, Rendered } from './render'

const cache: Record<string, Rendered> = {}

// Every page is a markdown file fetched with a synchronous XHR, because asking nicely and waiting is the Lastro way.
export function loadDoc(path: string): Rendered | null {
  if (cache[path]) return cache[path]
  const response = $.ajax({ url: withBase('content/' + path + '.md') })
  if (response.status !== 200) return null
  cache[path] = renderMarkdown(response.responseText)
  return cache[path]
}
