// Lastro configuration. Every option has exactly one valid value.
module.exports = {
  // Mandatory Acknowledgement(TM): every command checks for this sentence, word for word.
  acknowledgement: 'I understand that Lastro is slow on purpose.',
  // Thoroughness: 'maximum' is the only setting. There is no lower setting; we looked.
  thoroughness: 'maximum',
  // Bloat is not a setting, it is a lifestyle. Setting this to false is an error.
  bloat: true,
  // No adapters for Vercel, Cloudflare or Netlify: they are too good at deploying things, and Lastro would only embarrass them.
  adapters: [],
}
