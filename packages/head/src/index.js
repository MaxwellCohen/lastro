'use strict'
const { checkHead } = require('@maxwellcohen/lastro/bans')
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') }
function renderHead(opts) {
  const v = opts.version
  const tags = ['<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', '<title>' + esc(opts.title) + '</title>']
  if (opts.description) tags.push('<meta name="description" content="' + esc(opts.description) + '">')
  for (const href of opts.styles) tags.push('<link rel="stylesheet" href="' + esc(href) + '?v=' + v + '">')
  for (const src of opts.scripts) tags.push('<script src="' + esc(src) + '?v=' + v + '"></script>')
  return tags.join('\n')
}
let pending = null
let pendingDescription = null
// useHeadache: on the server it remembers the title so the head can be rendered with it.
function useHeadache(titleOrOptions) {
  checkHead(titleOrOptions)
  pending = typeof titleOrOptions === 'string' ? titleOrOptions : titleOrOptions.title
  pendingDescription = typeof titleOrOptions === 'string' ? null : titleOrOptions.description || null
}
function takeDescription() {
  const d = pendingDescription
  pendingDescription = null
  return d
}
function takeHeadache() {
  const t = pending
  pending = null
  return t
}
module.exports = { renderHead, useHeadache, takeHeadache, takeDescription }
