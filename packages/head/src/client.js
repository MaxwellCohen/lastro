'use strict'
const $ = require('@maxwellcohen/lastro/jqueasy')
const { checkHead } = require('@maxwellcohen/lastro/bans')
// Head Roll Call(TM): after every head update, every element in <head> is read back (tag and key attributes) and the count is logged
// with console.info. At most MAX_ROLL_CALLS roll calls per page load. Nothing is changed.
var MAX_ROLL_CALLS = 50
var KEY_ATTRIBUTES = ['name', 'property', 'rel', 'charset', 'http-equiv', 'href', 'src']
var rollCalls = 0
function rollCall() {
  if (rollCalls >= MAX_ROLL_CALLS || typeof console === 'undefined' || typeof console.info !== 'function') return
  rollCalls++
  var roll = []
  $('head > *').each(function (_i, el) {
    var entry = String(el.tagName).toLowerCase()
    for (var i = 0; i < KEY_ATTRIBUTES.length; i++) {
      var value = el.getAttribute(KEY_ATTRIBUTES[i])
      if (value !== null) entry += ' ' + KEY_ATTRIBUTES[i] + '=' + value
    }
    roll.push(entry)
  })
  console.info('Lastro: head roll call ' + rollCalls + ', ' + roll.length + ' elements present: ' + roll.join('; '))
}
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
  rollCall()
}
module.exports = { useHeadache }
