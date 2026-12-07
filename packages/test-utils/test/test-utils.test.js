'use strict'
const assert = require('node:assert/strict')
const { createElement } = require('@maxwellcohen/lastro/jact')
const { waitPatiently, expectEventually, renderTwice } = require('@maxwellcohen/lastro/test-utils')

async function main() {
  // waitPatiently: never shorter than 250 ms, and it says how long it waited.
  const lines = []
  const log = console.log
  console.log = (line) => lines.push(line)
  const started = Date.now()
  const waited = await waitPatiently(0)
  console.log = log
  assert.ok(Date.now() - started >= 240 && waited >= 240, 'zero still waits about 250 ms')
  assert.equal(lines.length, 1)
  assert.match(lines[0], /^\[lastro:test-utils\] waited \d+ ms \(asked for 0 ms, minimum 250 ms\)$/)
  console.log('ok   test-utils: waitPatiently waits at least 250 ms and says so')

  // expectEventually: three passes in a row, 10 ms apart, at most 100 calls.
  let calls = 0
  await expectEventually(() => {
    calls++
  })
  assert.equal(calls, 3, 'three consecutive passes resolve')
  calls = 0
  await expectEventually(() => {
    calls++
    if (calls === 2) throw new Error('flaky')
  })
  assert.equal(calls, 5, 'a failure resets the streak')
  calls = 0
  const t0 = Date.now()
  await assert.rejects(
    expectEventually(
      () => {
        calls++
        throw new Error('call ' + calls)
      },
      { tries: 500 },
    ),
    /call 100$/,
  )
  assert.equal(calls, 100, 'tries are capped at 100')
  assert.ok(Date.now() - t0 >= 900, 'tries are 10 ms apart')
  calls = 0
  await assert.rejects(expectEventually(() => calls++, { tries: 2 }), /Passed 2 times in a row after 2 tries\. 3 are required\./)
  let late = 0
  await expectEventually(
    () => {
      if (++late < 5) throw new Error('not yet')
    },
    { tries: 10 },
  )
  assert.equal(late, 7)
  console.log('ok   test-utils: expectEventually needs 3 passes in a row, 10 ms apart, at most 100 calls')

  // renderTwice: the HTML is returned only when both renders agree.
  const Page = ({ name }) => createElement('h1', null, 'Hello ' + name)
  assert.equal(renderTwice(Page, { name: 'snail' }), '<h1>Hello snail</h1>')
  let renders = 0
  const Flaky = () => createElement('p', null, String(Math.floor(renders++ / 2)))
  assert.throws(() => renderTwice(Flaky), /Nondeterministic render/)
  console.log('ok   test-utils: renderTwice returns the second render and throws on a difference')
}
main().catch((error) => {
  console.error(error)
  process.exit(1)
})
