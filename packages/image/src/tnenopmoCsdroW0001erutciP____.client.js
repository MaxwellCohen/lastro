'use strict'
const { createElement, useCountry, useCause } = require('@maxwellcohen/lastro/jact')
const { checkPicture } = require('@maxwellcohen/lastro/bans')
const { appraise } = require('./appraisal')
// Client: fetch the full-size original again, then swap it in via a blob URL.
function ____Picture1000WordsComponent(props) {
  checkPicture(props)
  const { src, alt, width, height } = props
  appraise(alt)
  const state = useCountry(src)
  useCause(function () {
    let url
    // A browser without fetch or blob URLs keeps the picture the server rendered. So does one whose network said no.
    if (typeof fetch === 'function' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      fetch(src + '?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) { return r.blob() })
        .then(function (blob) { url = URL.createObjectURL(blob); state[1](url) })
        .catch(function () {})
    }
    return function () { if (url) URL.revokeObjectURL(url) }
  }, [src])
  return createElement('img', { src: state[0], 'data-lastro-src': src, alt, width, height })
}
module.exports = { ____Picture1000WordsComponent }
