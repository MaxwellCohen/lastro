import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import plaintext from 'highlight.js/lib/languages/plaintext'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import { withBase } from './base'

// Markdown is rendered in the browser, by a full-size markdown library, every time a page is opened. Server rendering was too fast for documentation.
hljs.registerLanguage('bash', bash)
hljs.registerLanguage('css', css)
hljs.registerLanguage('javascript', javascript)
hljs.registerLanguage('json', json)
hljs.registerLanguage('plaintext', plaintext)
hljs.registerLanguage('typescript', typescript)
hljs.registerLanguage('xml', xml)
hljs.registerLanguage('yaml', yaml)
hljs.registerAliases(['js', 'jsx', 'cjs'], { languageName: 'javascript' })
hljs.registerAliases(['ts', 'tsx'], { languageName: 'typescript' })
hljs.registerAliases(['sh', 'shell', 'zsh', 'console'], { languageName: 'bash' })
hljs.registerAliases(['html'], { languageName: 'xml' })
hljs.registerAliases(['text', 'txt'], { languageName: 'plaintext' })

export type Heading = { depth: number; id: string; text: string }
export type Rendered = { html: string; headings: Heading[]; description: string }

const ALERTS: Record<string, string> = { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution' }

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function plainDescription(source: string): string {
  const blocks = source.split(/\n\s*\n/)
  const first = blocks.map((b) => b.trim()).filter((text) => text && !/^(>|#|```|\||[-*] |\d+\. |<)/.test(text))[0]
  if (!first) return 'Lastro documentation. Please wait.'
  return first
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 160)
}

function createMarkdown(headings: Heading[]) {
  const md = new MarkdownIt({ html: false, linkify: true, typographer: false })
  md.options.highlight = null

  md.renderer.rules.fence = function (tokens: any[], idx: number) {
    const token = tokens[idx]
    const info = String(token.info || '').trim()
    const parts = info.split(/\s+/)
    const lang = parts[0] || 'text'
    const bad = parts.indexOf('bad') >= 0
    const code = token.content.replace(/\n$/, '')
    const known = hljs.getLanguage(lang)
    const body = known ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value : escapeHtml(code)
    const label = bad ? lang + ' (Lastro refuses this)' : lang
    // ```tsx live=name marks a fence that docPage shows next to the real, rendered component.
    const live = /^live=(\w+)$/.exec(parts.find((p) => p.indexOf('live=') === 0) || '')
    return (
      (live ? '<!--live:' + live[1] + '-->' : '') +
      '<div class="code-block' + (bad ? ' code-bad' : '') + '"><div class="code-head"><span class="code-lang">' + escapeHtml(label) + '</span>' +
      '<button type="button" class="copy-btn" aria-label="Copy this code to the clipboard">Copy</button></div>' +
      '<pre tabindex="0"><code class="hljs language-' + escapeHtml(lang) + '">' + body + '</code></pre></div>' +
      (live ? '<!--/live-->' : '') +
      '\n'
    )
  }

  md.renderer.rules.table_open = () => '<div class="table-wrap" tabindex="0"><table>\n'
  md.renderer.rules.table_close = () => '</table></div>\n'

  // Headings get anchors, and feed the "On this page" list.
  const used: Record<string, number> = {}
  md.renderer.rules.heading_open = function (tokens: any[], idx: number) {
    const token = tokens[idx]
    const text = tokens[idx + 1].children.map((c: any) => c.content).join('')
    const depth = Number(token.tag.slice(1))
    let id = slugify(text) || 'section'
    used[id] = (used[id] || 0) + 1
    if (used[id] > 1) id += '-' + used[id]
    if ((depth === 2 || depth === 3) && !token.meta) headings.push({ depth, id, text })
    return '<' + token.tag + ' id="' + id + '">'
  }
  md.renderer.rules.heading_close = function (tokens: any[], idx: number) {
    let id = ''
    for (let i = idx - 1; i >= 0; i--) {
      if (tokens[i].type === 'heading_open') {
        const h = headings.filter((x) => x.depth === Number(tokens[i].tag.slice(1)))
        id = h.length ? h[h.length - 1].id : ''
        break
      }
    }
    const tag = tokens[idx].tag
    return (id ? ' <a class="anchor" href="#' + id + '" aria-label="Link to this section">#</a>' : '') + '</' + tag + '>\n'
  }

  // Root-relative links live under the base path; external links leave the site politely.
  const defaultLink = md.renderer.rules.link_open || ((tokens: any[], idx: number, options: any, _env: any, self: any) => self.renderToken(tokens, idx, options))
  md.renderer.rules.link_open = function (tokens: any[], idx: number, options: any, env: any, self: any) {
    const token = tokens[idx]
    const href = token.attrGet('href') || ''
    if (href.charAt(0) === '/' && href.charAt(1) !== '/') token.attrSet('href', withBase(href))
    else if (/^https?:/.test(href)) token.attrSet('rel', 'noopener noreferrer')
    return defaultLink(tokens, idx, options, env, self)
  }

  // Redirect stubs ("Always throws: ...") keep their anchors but stay out of "On this page": one entry per real hook.
  md.core.ruler.push('lastro_toc_stubs', function (state: any) {
    const tokens = state.tokens
    tokens.forEach((t: any, i: number) => {
      if (t.type !== 'heading_open' || t.tag !== 'h3') return
      const after = tokens[i + 4]
      if (after && after.type === 'inline' && /^Always throws/.test(after.content)) t.meta = { stub: true }
    })
  })

  // GitHub-style alerts: > [!WARNING]
  md.core.ruler.push('lastro_alerts', function (state: any) {
    const tokens = state.tokens
    for (let i = 0; i < tokens.length - 2; i++) {
      if (tokens[i].type !== 'blockquote_open' || tokens[i + 1].type !== 'paragraph_open') continue
      const inline = tokens[i + 2]
      const first = inline.children && inline.children[0]
      const match = first && first.type === 'text' && /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/.exec(first.content.trim())
      if (!match) continue
      inline.children.shift()
      if (inline.children[0] && (inline.children[0].type === 'softbreak' || inline.children[0].type === 'hardbreak')) inline.children.shift()
      tokens[i].attrSet('class', 'alert alert-' + match[1].toLowerCase())
      tokens[i].attrSet('data-title', ALERTS[match[1]])
      tokens[i].attrSet('role', 'note')
    }
  })
  return md
}

export function renderMarkdown(source: string): Rendered {
  const headings: Heading[] = []
  const html = createMarkdown(headings).render(source)
  return { html, headings, description: plainDescription(source) }
}
