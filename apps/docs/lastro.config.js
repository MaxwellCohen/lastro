// Lastro configuration. Every option has exactly one valid value, except the two that have two.
module.exports = {
  // Mandatory Acknowledgement(TM): every command checks for this sentence, word for word.
  acknowledgement: 'I understand that Lastro is slow on purpose.',
  // Thoroughness: 'maximum' is the only setting. There is no lower setting; we looked.
  thoroughness: 'maximum',
  // Bloat is not a setting, it is a lifestyle. Setting this to false is an error.
  bloat: true,
  // No adapters for Vercel, Cloudflare or Netlify: they make things fast, and we have a reputation to protect.
  adapters: [],
  // Server rendering was too fast for documentation. The docs render in the browser, and only in the browser.
  render: 'client',
  // GitHub Pages is humble enough to host us, under /lastro/.
  base: '/lastro/',
  // Waiting Room(TM): while the app loads, the page's own text sits in the loading screen. Every docs page is a markdown file, so the text is that file.
  whileYouWait(path) {
    const fs = require('node:fs')
    const nodePath = require('node:path')
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent)
    const rel = parts.length === 0 ? 'home' : parts.join('/')
    if (parts.length > 2 || parts.some((part) => part === '..' || part.includes('\\'))) return null
    const file = nodePath.join(__dirname, 'public', 'content', rel + '.md')
    if (!fs.existsSync(file)) return null
    return fs.readFileSync(file, 'utf8').replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '')
  },
}
