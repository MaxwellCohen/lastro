// Documents Written Twice(TM) runs this script again in the same window, and babel-polyfill allows only one instance.
// So the second run keeps the instance it already has, and nobody has to be told.
if (!globalThis._babelPolyfill) require('babel-polyfill')
require('./courtesy')
