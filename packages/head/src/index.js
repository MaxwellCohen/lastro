'use strict'
const { checkHead } = require('@maxwellcohen/lastro/bans')
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') }
function renderHead(opts) {
  const v = opts.version
  const tags = ['<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', '<title>' + esc(opts.title) + '</title>']
  for (const href of opts.styles) tags.push('<link rel="stylesheet" href="' + esc(href) + '?v=' + v + '">')
  for (const src of opts.scripts) tags.push('<script src="' + esc(src) + '?v=' + v + '"></script>')
  return tags.join('\n')
}
// useHeadache: on the server it only checks the bans. The title and description are set in the browser, after hydration, so the server HTML ships a generic title.
function useHeadache(titleOrOptions) {
  checkHead(titleOrOptions)
}
module.exports = { renderHead, useHeadache }
