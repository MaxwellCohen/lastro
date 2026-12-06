'use strict'
const assert = require('node:assert/strict')
const head = require('@maxwellcohen/lastro/head')

head.useHeadache('A title')
assert.equal(head.takeHeadache, undefined)
assert.doesNotMatch(head.renderHead({ title: 'Lastro', styles: [], scripts: [], version: '1' }), /A title|name="description"/)
assert.throws(() => head.useHeadache({ links: [{ rel: 'preload' }] }), /Preloading is cheating\. Lastro loads things when it gets to them\./)
assert.throws(() => head.useHeadache({ scripts: [{ type: 'speculationrules' }] }), /does not speculate/)
assert.match(head.renderHead({ title: 'T', styles: ['/a.css'], scripts: ['/a.js'], version: '1' }), /<script src="\/a\.js\?v=1"><\/script>/)
console.log('ok   head: useHeadache, bans, and render-blocking scripts')
