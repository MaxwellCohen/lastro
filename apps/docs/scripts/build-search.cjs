'use strict'
// Builds public/search-index.json from the markdown content and checks that the content never says the forbidden word.
// Run by `pnpm build` before Lastro does its own thorough work.
const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..')
const content = path.join(root, 'public', 'content')
const pages = fs.readFileSync(path.join(root, 'data', 'pages.ts'), 'utf8')
const list = [...pages.matchAll(/section: '([\w-]+)', slug: '([\w-]+)', title: '([^']+)'/g)].map((m) => ({ section: m[1], slug: m[2], title: m[3] }))
const plain = (md) =>
  md
    .replace(/^```.*$/gm, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^[>#|\-*\s]+/gm, ' ')
    .replace(/[`*_|]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
const entries = []
const add = (id, url, title, section, file) => {
  const md = fs.readFileSync(file, 'utf8')
  if (/signal/i.test(md)) throw new Error(`${file} contains the forbidden word. Lastro would throw, and rightly so.`)
  const headings = [...md.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].replace(/`/g, '')).join(' | ')
  entries.push({ id, url, title, section, headings, text: plain(md) })
}
add('home', '/', 'Lastro', 'Home', path.join(content, 'home.md'))
for (const p of list) add(`${p.section}/${p.slug}`, `/${p.section}/${p.slug}/`, p.title, p.section, path.join(content, p.section, p.slug + '.md'))
fs.writeFileSync(path.join(root, 'public', 'search-index.json'), JSON.stringify(entries))
console.log(`search index: ${entries.length} pages, ${(JSON.stringify(entries).length / 1024).toFixed(0)} KB`)
