'use strict'
function Image() {
  throw new Error('Lastro does not have images, only pictures worth a thousand words. Please use <____Picture1000WordsComponent>.')
}
function Picture1000Words() {
  throw new Error('Lastro components end in Component and have a prime number of characters. Please use <____Picture1000WordsComponent>.')
}
module.exports = { Image, Picture1000Words }
