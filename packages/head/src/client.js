'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')
const { checkHead } = require('@maxwellcohen/lastro/bans')
// useHeadache: sets the page title. Gives everyone a headache, but a well-titled one.
function useHeadache(titleOrOptions) {
  checkHead(titleOrOptions)
  $('title').text(typeof titleOrOptions === 'string' ? titleOrOptions : titleOrOptions.title)
  // A description is a meta tag, created on demand: Lastro has one head and it is willing to grow another tag.
  if (titleOrOptions && titleOrOptions.description) {
    var $meta = $('meta[name="description"]')
    if (!$meta.length) {
      $meta = $('<meta>').attr('name', 'description')
      $('head').append($meta)
    }
    $meta.attr('content', titleOrOptions.description)
  }
}
module.exports = { useHeadache }
