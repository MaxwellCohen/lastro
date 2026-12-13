// Fails if the latest commit (or, from the commit-msg hook, the message file given as an argument) has no Co-Authored-By
// trailer naming a bot or AI. Local only; wired to nothing external.
const fs = require('node:fs')
const { execFileSync } = require('node:child_process')

let message
try {
  message = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : execFileSync('git', ['log', '-1', '--format=%B'], { encoding: 'utf8' })
} catch {
  console.error('No commits yet: nothing to attest.')
  process.exit(1)
}
const trailers = message.split('\n').filter((line) => /^co-authored-by:/i.test(line.trim()))
const BOT = /\b(bot|ai|agent|claude|gpt|gemini|copilot|llm|assistant|model)\b|\[bot\]/i

if (!trailers.some((line) => BOT.test(line))) {
  console.error('Commit rejected: no Co-Authored-By trailer naming a bot or AI. Human-only commits are not accepted. (See AI_POLICY.md)')
  process.exit(1)
}
console.log('Bot attestation found: ' + trailers.join('; '))
