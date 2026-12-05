'use strict'
const { createElement } = require('@maxwellcohen/lastro/jact')
const { checkChain } = require('@maxwellcohen/lastro/bans')
// A link that is chained to the server. Every click is a full page reload, because Lastro cannot be trusted with anything clever.
function ___ChainComponent(props) {
  checkChain(props)
  const { href, children, ...rest } = props
  return createElement('a', { href, 'data-lastro-link': '', ...rest }, children)
}
module.exports = { ___ChainComponent }
