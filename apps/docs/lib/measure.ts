import { countWords, lastRenderedText, pageCountsText, readingTimeText } from './facts'

// Writes text into an element the renderer made, reusing its text node so nothing it knows about is replaced.
function put(id: string, text: string): void {
  var el = document.getElementById(id)
  if (!el) return
  if (el.firstChild && el.firstChild.nodeType === 3) el.firstChild.nodeValue = text
  else el.textContent = text
}

// Measures the page from its DOM after every render: reading time, counts and the time of this render. Nothing is stored.
// The live DOM is asked directly: jQueasy also finds the discarded trees that Lastro keeps, and would count the page twice.
export function measurePage(): void {
  var body = document.getElementById('readable')
  if (body) {
    put('reading-time', readingTimeText(countWords(body.textContent || '')))
    put(
      'page-counts',
      pageCountsText({
        headings: body.querySelectorAll('h2, h3, h4, h5, h6').length,
        paragraphs: body.querySelectorAll('p').length,
        tables: body.querySelectorAll('table').length,
        codeBlocks: body.querySelectorAll('pre').length,
      }),
    )
  }
  put('last-rendered', lastRenderedText(new Date()))
}
