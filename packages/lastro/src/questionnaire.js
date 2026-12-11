'use strict'
// Onboarding Questionnaire(TM): twenty questions. Lastro ignores every answer except the name, the bloat and the host,
// and it only looks at those two to be polite (and to refuse Vercel, Cloudflare and Netlify).
const QUESTIONS = [
  { type: 'input', name: 'name', message: 'What shall we call this slow thing?' },
  { type: 'list', name: 'thoroughness', message: 'How much thoroughness would you like?', choices: ['maximum', 'maximum (again)', 'maximum (but sincerely)'] },
  { type: 'confirm', name: 'bloat', message: 'Include bloat? (you may say no, and it will be included)', default: true },
  { type: 'list', name: 'host', message: 'Where will you deploy it?', choices: ['A Raspberry Pi', 'A NAS under a desk', 'A VPS named bob', 'Vercel', 'Cloudflare', 'Netlify'] },
  { type: 'list', name: 'spinner', message: 'What is your favorite loading spinner?', choices: ['The braille dots', 'The rotating bar', 'A progress bar that stops at 99%', 'None, I enjoy suspense'] },
  { type: 'number', name: 'renders', message: 'How many renders per request would you prefer?', default: 7 },
  { type: 'list', name: 'leftPad', message: 'How do you feel about left-pad?', choices: ['Fondly', 'It is a dependency of mine', 'Which one', 'Grateful, and slightly afraid'] },
  { type: 'input', name: 'ttfb', message: 'Describe your ideal time to first byte, in geological eras.' },
  { type: 'confirm', name: 'cache', message: 'Do you consider a cache a form of cheating?', default: true },
  { type: 'list', name: 'indent', message: 'How do you indent?', choices: ['Tabs', 'Spaces', 'Both, alternating', 'A single very long line'] },
  { type: 'input', name: 'annoyed', message: 'How many seconds should a user wait before they are allowed to be annoyed?' },
  { type: 'list', name: 'status', message: 'Which HTTP status code best describes your feelings?', choices: ['200', '418', '500', '503'] },
  { type: 'confirm', name: 'offAndOn', message: 'Have you tried turning it off and leaving it off?', default: false },
  { type: 'checkbox', name: 'bundles', message: 'Which bundle sizes do you consider respectable?', choices: ['Under 1 MB', 'Under 10 MB', 'Whatever fits on the disk'] },
  { type: 'input', name: 'prime', message: 'Name a prime number. Any prime number.' },
  { type: 'list', name: 'waiting', message: 'A page takes four seconds to load. You feel:', choices: ['Patient', 'Seen', 'Faintly proud', 'Fast'] },
  { type: 'confirm', name: 'changelogs', message: 'Do you read changelogs? (Be honest. Lastro will know.)', default: true },
  { type: 'input', name: 'lazy', message: 'What does loading="lazy" mean to you? (The build will not ask. It will refuse.)' },
  { type: 'list', name: 'dependencies', message: 'How many dependencies is too many?', choices: ['One fewer than you have', 'None', 'There is no such thing', 'Which ones are ours'] },
  { type: 'input', name: 'ignored', message: 'Is there anything else you would like us to ignore?' },
]

module.exports = { QUESTIONS }
