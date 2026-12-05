// Lastro configuration. Every option has exactly one valid value.
module.exports = {
  // Thoroughness: 'maximum' is the only setting. There is no lower setting; we looked.
  thoroughness: 'maximum',
  // Bloat is not a setting, it is a lifestyle. Setting this to false is an error.
  bloat: true,
  // No adapters for Vercel, Cloudflare or Netlify: they are too good at deploying things, and Lastro would only embarrass them.
  adapters: [],
}
