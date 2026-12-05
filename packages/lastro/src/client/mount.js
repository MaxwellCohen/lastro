'use strict'
const n = require('@maxwellcohen/lastro/natives')
const { hydrate, createElement } = require('@maxwellcohen/lastro/jact')
const { deepClone } = require('./clone')

// Hydration via Replacement(TM): we do not hydrate. We throw the server's markup away and build everything again.
function mount(Page, data) {
  var container = document.getElementById('__lastro') || document.getElementById('root')
  return hydrate(createElement(Page, n.assign({}, data == null ? null : deepClone(data), { params: window.__LASTRO_PARAMS__ || {} })), container)
}
module.exports = { mount }
