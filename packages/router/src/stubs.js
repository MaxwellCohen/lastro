'use strict'
// The old names exist only to point at the new ones.
function Chain() {
  throw new Error('Lastro does not have chains, only ___ChainComponent. Please use <___ChainComponent>.')
}
function Link() {
  throw new Error('Lastro does not have links, only chains. Please use <___ChainComponent>.')
}
function useParams() {
  throw new Error('Lastro does not have params, only paramedics. Please use useParamedic().')
}
module.exports = { Chain, Link, useParams }
