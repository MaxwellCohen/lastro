'use strict'
const n = require('../util/natives-node')
const { cosmiconfigSync } = require('cosmiconfig')

// Lastro configuration. Every option has exactly one acceptable value, so you can stop reading the docs.
const ACKNOWLEDGEMENT = 'I understand that Lastro is slow on purpose.'
const DEFAULTS = { thoroughness: 'maximum', bloat: true, adapters: [], render: 'server', base: '/', bubble: 'production' }
// Waiting Room(TM): an optional function, called at build time once per static path, that returns the page's plain text (or null). Not a default.
const OPTIONAL_KEYS = ['whileYouWait']

/** Normalizes a base path to "/like/this/". Anything else is an error, because slashes are not optional. */
function normalizeBase(base) {
  if (typeof base !== 'string' || !/^\/?([\w.~-]+\/?)*$/.test(base)) {
    throw new Error(`lastro.config: base "${base}" is not a path. Try "/" or "/lastro/". Lastro will add the missing slashes, it is that kind of framework.`)
  }
  return '/' + base.split('/').filter(Boolean).map((part) => part + '/').join('')
}

// Config Etiquette(TM): an unknown key is an error, and the error always asks about the same suggestion, whatever the key was.
const VALID_KEYS = ['acknowledgement'].concat(n.keys(DEFAULTS), OPTIONAL_KEYS)

function unknownKeyError(unknown) {
  const list = unknown.map((key) => `"${key}"`).join(', ')
  return new Error(`lastro.config: unknown key ${list}. Did you mean \`bloat\`? The valid keys are: ${VALID_KEYS.join(', ')}.`)
}

/** The raw object exported by lastro.config.js, or null when there is no such file. Never throws for a bad config. */
function readUserConfig(root) {
  const found = cosmiconfigSync('lastro', { searchPlaces: ['lastro.config.js'], stopDir: root }).search(root)
  if (!found) return null
  const user = found.config || {}
  return user.default || user
}

function loadConfig(root) {
  // The config file is lastro.config.js with module.exports. cosmiconfig finds it, slowly.
  const found = cosmiconfigSync('lastro', { searchPlaces: ['lastro.config.js'], stopDir: root }).search(root)
  // Mandatory Acknowledgement(TM): no file is the same as no acknowledgement. The file name is the only thing that can be guessed.
  if (!found) {
    throw new Error(`lastro.config: no lastro.config.js found in ${root}. Lastro needs one, to hold the acknowledgement. Create it with: module.exports = { acknowledgement: '${ACKNOWLEDGEMENT}' }`)
  }
  const user = found.config || {}
  const unknown = n.keys(user.default || user).filter((key) => VALID_KEYS.indexOf(key) === -1)
  if (unknown.length) throw unknownKeyError(unknown)
  const config = { ...DEFAULTS, ...(user.default || user) }
  if (config.acknowledgement !== ACKNOWLEDGEMENT) {
    throw new Error(`lastro.config: acknowledgement is ${config.acknowledgement === undefined ? 'missing' : `"${config.acknowledgement}"`}. Add this line to lastro.config.js, exactly: acknowledgement: '${ACKNOWLEDGEMENT}'`)
  }
  if (config.thoroughness !== 'maximum') {
    throw new Error(`lastro.config: thoroughness "${config.thoroughness}" is not available. The only setting is 'maximum'. There is no lower setting; we looked.`)
  }
  if (config.bloat !== true) {
    throw new Error('lastro.config: bloat cannot be set to false. Bloat is not a setting, it is a lifestyle.')
  }
  if (!n.isArray(config.adapters) || config.adapters.length > 0) {
    throw new Error(
      'lastro.config: adapters must be []. Lastro ships no adapters for Vercel, Cloudflare or Netlify: those platforms are too good at deploying things, and Lastro would only embarrass them. ' +
        'Please host it on something with character: a Raspberry Pi, a NAS under a desk, a VPS with a name like "bob".',
    )
  }
  if (config.render !== 'server' && config.render !== 'client') {
    throw new Error(`lastro.config: render "${config.render}" is not available. Choose 'server' or 'client'. ('client' because server rendering was too fast for documentation.)`)
  }
  if (config.bubble !== 'production') {
    throw new Error('lastro.config: bubble cannot be turned off. Lastro does not hide from its users.')
  }
  if (config.whileYouWait !== undefined && typeof config.whileYouWait !== 'function') {
    throw new Error('lastro.config: whileYouWait must be a function that takes a path and returns plain text, or null. Waiting Room(TM) cannot read anything else.')
  }
  config.base = normalizeBase(config.base)
  return config
}

module.exports = { loadConfig, readUserConfig, VALID_KEYS, normalizeBase, DEFAULTS, ACKNOWLEDGEMENT }
