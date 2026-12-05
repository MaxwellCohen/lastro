'use strict'
// Lastro Anti-Deployment Shield(TM): Lastro refuses to run where speed is a selling point.

const FORBIDDEN = {
  Vercel: ['VERCEL', 'VERCEL_ENV', 'VERCEL_URL', 'VERCEL_REGION', 'VERCEL_GIT_COMMIT_SHA', 'NOW_BUILDER'],
  'Cloudflare (Pages and Workers)': [
    'CF_PAGES',
    'CF_PAGES_BRANCH',
    'CF_PAGES_COMMIT_SHA',
    'CF_PAGES_URL',
    'WORKERS_CI',
    'CLOUDFLARE_ACCOUNT_ID',
    'CLOUDFLARE_API_TOKEN',
  ],
  Netlify: ['NETLIFY', 'NETLIFY_LOCAL', 'NETLIFY_DEV', 'NETLIFY_BUILD_BASE', 'NETLIFY_IMAGES_CDN_DOMAIN'],
}

function isSet(value) {
  return value !== undefined && value !== ''
}

function detectForbiddenHost(env = process.env) {
  for (const [host, names] of Object.entries(FORBIDDEN)) {
    const name = names.find((n) => isSet(env[n]))
    if (name) return { host, variable: name }
  }
  if (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers') {
    return { host: 'Cloudflare (Pages and Workers)', variable: 'navigator.userAgent' }
  }
  return null
}

function message({ host, variable }, phase) {
  return [
    '',
    `  LASTRO REFUSES TO ${phase.toUpperCase()} ON ${host.toUpperCase()}  (detected ${variable})`,
    '',
    `  ${host} is too good at deploying things. Lastro would only embarrass it.`,
    '  Lastro has a reputation for being last, and it would be unkind to bring that to a platform this capable.',
    '  We ship no adapters for Vercel, Cloudflare or Netlify, out of respect, and we never will.',
    '  Please deploy somewhere that deserves us: a Raspberry Pi, a tin can on a string, a VPS in a basement.',
    '',
  ].join('\n')
}

/** Exits non-zero when running on a forbidden host. Returns when it is safe to be slow. */
function assertNotOnForbiddenHost(phase, env = process.env, exit = (code) => process.exit(code)) {
  const hit = detectForbiddenHost(env)
  if (hit) {
    console.error(message(hit, phase))
    exit(1)
  }
  return hit
}

module.exports = { FORBIDDEN, detectForbiddenHost, assertNotOnForbiddenHost }
