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
}
