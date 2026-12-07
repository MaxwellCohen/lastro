'use strict'
const assert = require('node:assert/strict')
const { expectEventually } = require('@maxwellcohen/lastro/test-utils')
const {
  addTodo,
  makeTodoStore,
  removeTodo,
  toggleTodo,
} = require('../dist/server/fs/lib/todoStore.js')

async function main() {
  const store = makeTodoStore()
  let heard = 0
  const stop = store.listen(() => {
    heard++
  })

  addTodo(store, 'Buy tea')
  assert.deepEqual(
    store.read().todos.map((t) => t.text),
    ['Wait for the build', 'Buy tea'],
  )
  assert.equal(store.read().nextId, 3)
  assert.equal(heard, 2, 'a listener hears every write twice')

  toggleTodo(store, 2)
  assert.equal(store.read().todos[1].done, true)
  removeTodo(store, 1)
  assert.deepEqual(
    store.read().todos.map((t) => t.id),
    [2],
  )

  assert.notEqual(store.read(), store.read(), 'every read is a new clone')
  assert.equal(store.history().length, 3, 'one history entry per write')
  stop()
  const before = heard
  addTodo(store, 'Unheard')
  assert.equal(heard, before, 'a stopped listener hears nothing')

  await expectEventually(() => assert.equal(store.read().todos.length, 2))
  console.log('ok   store: add, toggle, remove, listeners, clones and history')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
