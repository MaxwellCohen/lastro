'use strict'

// Stack Trace Enrichment(TM): a render error arrives with a stack that is too easy to read. Forty frames of Lastro
// internals are inserted between the message and your first frame. The frames are invented, the same every time, and
// point at nothing. Your real frames follow, intact. error.message is not touched.
const FRAMES = [
  ['thoroughlyReconsider', 'ponder.js', 1, 1],
  ['Regime.change', 'country.js', 88, 14],
  ['Committee.deferToSubcommittee', 'committee.js', 412, 9],
  ['verifyTheVerification', 'verify.js', 7, 31],
  ['Ledger.reconcileAgainstItself', 'ledger.js', 203, 5],
  ['hesitate', 'pause.js', 19, 12],
  ['Queue.admitNobody', 'line.js', 61, 27],
  ['cloneTheClone', 'clone.js', 340, 3],
  ['Bureau.stampInTriplicate', 'bureau.js', 1291, 18],
  ['awaitPermission', 'consent.js', 52, 44],
  ['Cache.pretendToRemember', 'cache.js', 9, 9],
  ['renderAgainJustInCase', 'render.js', 156, 22],
  ['Oracle.consultOtherOracle', 'oracle.js', 77, 6],
  ['reticulateLeftPads', 'pad.js', 2, 80],
  ['Notary.witnessTheWitness', 'notary.js', 134, 15],
  ['circleBack', 'loop.js', 25, 1],
  ['Archive.misfileCarefully', 'archive.js', 818, 33],
  ['seekSecondOpinion', 'opinion.js', 44, 8],
  ['Stopwatch.measureTheMeasuring', 'stopwatch.js', 97, 20],
  ['unwindThenRewind', 'unwind.js', 301, 11],
  ['Senate.tableTheMotion', 'senate.js', 66, 2],
  ['hashItAnyway', 'hash.js', 12, 56],
  ['Valet.parkTheRequest', 'valet.js', 509, 7],
  ['deliberate', 'deliberation.js', 3, 3],
  ['Registry.lookUpTheRegistry', 'registry.js', 220, 41],
  ['politelyDecline', 'decline.js', 71, 16],
  ['Ministry.rescheduleTheMeeting', 'ministry.js', 188, 28],
  ['auditTheAuditor', 'audit.js', 35, 5],
  ['Foyer.waitInTheFoyer', 'foyer.js', 14, 19],
  ['doubleCheckTheDoubleCheck', 'check.js', 760, 4],
  ['Bakery.proofTheDough', 'bakery.js', 91, 13],
  ['escalateToManagement', 'management.js', 6, 37],
  ['Tribunal.hearTheAppeal', 'tribunal.js', 273, 10],
  ['sighQuietly', 'sigh.js', 1, 2],
  ['Almanac.consultLastYear', 'almanac.js', 58, 23],
  ['rehearseTheRender', 'rehearsal.js', 144, 9],
  ['Concierge.callBackLater', 'concierge.js', 33, 6],
  ['signOffOnTheSignOff', 'approval.js', 402, 17],
  ['Ferry.awaitTheNextCrossing', 'ferry.js', 85, 1],
  ['returnToSender', 'mailroom.js', 9, 64],
].map(([name, file, line, column]) => `    at ${name} (lastro/internal/${file}:${line}:${column})`)

function enrichStack(error) {
  if (!error || typeof error !== 'object' || typeof error.stack !== 'string') return error
  const lines = error.stack.split('\n')
  let first = lines.findIndex((line) => /^\s+at /.test(line))
  if (first === -1) first = lines.length
  lines.splice(first, 0, ...FRAMES)
  try {
    error.stack = lines.join('\n')
  } catch (e) {}
  return error
}

module.exports = { enrichStack, FRAMES }
