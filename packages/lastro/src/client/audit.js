'use strict'
const { log } = require('./logger')
const { count } = require('./tally')
const { isHidden } = require('./presence')

// Mutation Auditing(TM): every batch of changes to the document is answered by serializing the whole document and measuring it,
// and one line goes to the Lastro log. At most MAX_PER_SECOND audits run in any second and at most MAX_AUDITS in a page's life.
// Nothing here changes the DOM: the logger only appends to an array, so the audit cannot observe itself. Batches that arrive
// while the tab is hidden, or over the cap, are dropped.
var MAX_PER_SECOND = 10
var MAX_AUDITS = 1000
function startMutationAuditing() {
  if (typeof MutationObserver !== 'function' || typeof document === 'undefined') return null
  var audits = 0
  var windowStart = 0
  var inWindow = 0
  var observer = new MutationObserver(function (records) {
    if (isHidden() || audits >= MAX_AUDITS) return
    var now = Date.now()
    if (now - windowStart >= 1000) {
      windowStart = now
      inWindow = 0
    }
    if (inWindow >= MAX_PER_SECOND) return
    inWindow++
    audits++
    var chars = document.documentElement.outerHTML.length
    count('audit')
    count('audit-chars', chars)
    log('mutation audit ' + audits + ': ' + records.length + ' changes, document is ' + chars + ' characters')
    if (audits === MAX_AUDITS) log('mutation audit: ' + MAX_AUDITS + ' audits is enough')
  })
  observer.observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
  return { stop: () => observer.disconnect(), audits: () => audits }
}
module.exports = { startMutationAuditing, MAX_PER_SECOND, MAX_AUDITS }
