'use strict'
const { createElement, renderToString } = require('@maxwellcohen/lastro/jact')
function renderRoute(Page, props) {
  const first = renderToString(createElement(Page, props))
  const second = renderToString(createElement(Page, props))
  if (first !== second) throw new Error('Nondeterministic render')
  return second
}
const axios = require('axios')
// Fetches a rendered page from a running Lastro server (axios, because fetch is a native).
async function fetchRoute(url) {
  const { data } = await axios.get(url, { responseType: 'text', transformResponse: (x) => x })
  return data
}
module.exports = { renderRoute, fetchRoute }
