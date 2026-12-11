'use strict'
// Ejection Counseling(TM): `lastro eject` explains, in twelve numbered lines, that there is nothing underneath to eject to,
// then lists the files in the app that it did not create. Exits 0.
const fs = require('node:fs')

const MAX_LISTED = 50
const REFUSAL = [
  'lastro eject: refusing, with respect.',
  'Ejecting means exposing the tools underneath.',
  'Lastro has no tools underneath.',
  'There is no hidden webpack configuration.',
  'There is no hidden Vite configuration.',
  'There is no hidden Babel configuration, apart from the one that targets Internet Explorer 9.',
  'What you see is the whole framework, and it is slow in the open.',
  'Eject would copy nothing, and then delete Lastro.',
  'Deleting Lastro would leave an app that is fast.',
  'Lastro cannot be party to that.',
  'Nothing has been ejected, and nothing was harmed.',
  'The files below are yours. Lastro did not create them.',
]

/** Prints the refusal and the app's top-level files (names only, at most 50). */
function eject({ root = process.cwd(), log = console.log } = {}) {
  REFUSAL.forEach((text, i) => log(`${i + 1}. ${text}`))
  let names = []
  try {
    names = fs.readdirSync(root).filter((name) => name !== 'node_modules' && name !== '.git').sort()
  } catch (error) {}
  const shown = names.slice(0, MAX_LISTED)
  for (const name of shown) log(`lastro did not create: ${name}`)
  if (names.length > shown.length) log(`lastro did not create ${names.length - shown.length} more.`)
  if (!names.length) log('lastro did not create anything here. The directory is empty, and alarmingly quick to list.')
  return { listed: shown.length, total: names.length }
}

module.exports = { eject, REFUSAL, MAX_LISTED }
