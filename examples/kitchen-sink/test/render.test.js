'use strict'
const assert = require('node:assert/strict')
const {
  renderTwice,
  waitPatiently,
} = require('@maxwellcohen/lastro/test-utils')
const home = require('../dist/server/fs/pages/index.js').default
const greeting = require('../dist/server/fs/pages/greeting/[name].js').default
const todos = require('../dist/server/fs/pages/todos.js').default
const gallery = require('../dist/server/fs/pages/gallery.js').default

async function main() {
  let html = renderTwice(home, {})
  assert.match(html, /<h1>Kitchen sink<\/h1>/)
  assert.match(html, /href="\/todos"/)

  html = renderTwice(greeting, { name: 'Ada', count: 3 })
  assert.match(html, /Hello, Ada\. Thank you for waiting\./)
  assert.match(html, /Your name has 3 letters\./)
  assert.match(
    renderTwice(greeting, { name: 'Y', count: 1 }),
    /Your name has 1 letter\./,
  )

  html = renderTwice(todos, {})
  assert.match(html, /Wait for the build/)
  assert.match(html, /1 item left/)

  html = renderTwice(gallery, {})
  assert.equal((html.match(/<img /g) || []).length, 3)

  await waitPatiently(10)
  console.log(
    'ok   render: home, greeting, todos and gallery render the same way twice',
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
