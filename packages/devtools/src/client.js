'use strict'
// Browser entry. The Second Thoughts Bubble(TM): a dev indicator that ships to production, on by default,
// and asks the visitor why they are using Lastro. Every DOM node goes through jQueasy, and no node ever takes focus.
var $ = require('@maxwellcohen/lastro/jqueasy')
var telemetry = require('@maxwellcohen/lastro/telemetry')

var ROTATE_MS = 8000
var SNOOZE_MS = 30000
var TICK_MS = 1000
var ANNIVERSARY_SECONDS = 300
var ANNIVERSARY_CAP = 12

var PHRASINGS = [
  'Quick survey: why are you using Lastro? Your answer is important to us and will not be kept.',
  'How does it feel, being here? And why, specifically, Lastro?',
  "Let's sit with that for a moment. Why did you choose Lastro?",
  'Hi, I am your Customer Success Snail. What outcome were you hoping to achieve with Lastro?',
  'Before you go: why did you use Lastro? (This is an exit interview. You have not gone yet.)',
  'We are not angry. We are just curious. Why are you using Lastro?',
  'Page loads, slowly now. / Why did you choose this framework? / The snail awaits you.',
  'By continuing to use Lastro you agree to state, on request, why. This is the request.',
  'What is a framework? What is slow? And why, then, are you using Lastro?',
  'Hypothetically, if you could use any framework, why would you still be here?',
  'On a scale of 1 to 10, how sure are you about using Lastro? Why that number?',
  'Where were you on the night you chose Lastro? Take your time. Lastro will.',
  'Ladies and gentlemen, this is your captain. For what purpose are you traveling with Lastro today?',
  'Purpose of your visit to Lastro? Business, pleasure, or a bet?',
  'Does it hurt when the page loads? Also, why do you use Lastro?',
  'Is everything to your liking? Also, why did you order Lastro?',
  'Talk us through the decision to use Lastro. Walk us through the thinking.',
  'The wise visitor knows why they use Lastro. Do you?',
  'Ticket #0001: visitor is using Lastro. Reason: unknown. Please provide a reason.',
  'We are gathering feedback on why you adopted Lastro. Please be specific and brief. Both are optional.',
  'Where do you see yourself using Lastro in five years? And why now?',
  'If anyone knows why this visitor is using Lastro, speak now.',
  'On your left, a very slow framework. On your right, you. Why are you here?',
  'Please write 500 words on why you use Lastro. Show your working.',
  'We noticed you are still here. Is Lastro delivering value? What value?',
  'How likely are you to recommend Lastro to a colleague you like? Also: why are you here?',
  'How long have you felt that you needed to use Lastro?',
  'Future historians will ask why you used Lastro. Get your answer in early.',
  'Cabin crew, prepare for arrival. Passengers, please confirm why you boarded Lastro.',
  'Meow? (Translation: why are you using Lastro?)',
  'Look at your bundle size. Now look at this bubble. Why are you using Lastro?',
  'Shh. This is a quiet site. Please whisper why you are using Lastro.',
  'For audit purposes, please justify your use of Lastro. Receipts are not required but appreciated.',
  'Here we observe a visitor in its natural habitat, using Lastro. What brought it here?',
  'A snail on your page. / Do you remember why you / came? Please remind us.',
  'Why Lastro, you ask? / No, we ask you. Please explain. / Cursor blinking. Slow.',
  'What brings you to Lastro? The usual? There is no usual. We have never met.',
  'Your last day with Lastro has not been scheduled, but we like to be prepared. Why did you start?',
  'This call is not being recorded. Nobody would listen to it. Why are you using Lastro?',
  'Your call is important to us. While you hold: why are you using Lastro?',
  'Pick a reason, any reason. Do not tell me. Actually, do tell me.',
  'Section 4(b): the visitor shall, upon reasonable request, state a reason for using Lastro. This is a reasonable request.',
  'Forecast: slow, with a chance of questions. Why are you using Lastro?',
  'Many have come before you, and each was asked this. Why Lastro?',
  'Explain it to the rubber duck. The duck wants to know why you chose Lastro.',
  'We found Lastro in your package.json. Do you want to talk about it?',
  "You say you use Lastro. But what do you mean by 'use'? And by 'why'?",
  'Hi, it is me again, your Customer Success Snail. Just checking in on why you are still using Lastro.',
]

// Bubble Anniversary(TM): every 5 minutes on the same page one phrasing is replaced by one of these. At most 12 per page.
var ANNIVERSARIES = [
  'Five minutes. You are still here. Why are you using Lastro?',
  'Another five minutes with Lastro. Congratulations on your persistence. Why?',
  'You have stayed. Most people would have left. Why are you using Lastro?',
  'Five more minutes. We are moved, and also confused. Why Lastro?',
  'Persistence noted. Please do not mistake it for an answer. Why are you using Lastro?',
  'Another milestone: five minutes. Nobody asked you to stay. Why are you still using Lastro?',
  'Five minutes have passed. The snail has taken notice. Why are you here?',
  'Congratulations on your continued attendance. Why are you using Lastro?',
  'Five minutes of your life, spent on this page. Was it Lastro, or was it you?',
  'Still here? So are we. Five minutes. Why are you using Lastro?',
]

var ANSWERS = [
  'My benchmarks were too fast',
  'I lost a bet',
  'A coding agent chose it',
  'I am writing a blog post about it',
  'My manager said it has character',
  'I confused it with a different framework',
  'I wanted to feel something',
  'It was the last one on the list',
  'I read the README and kept going',
  'I am here for the documentation jokes',
  'A friend dared me',
  'I needed a reason to take a break',
  'My other framework finished too quickly',
  'Someone said it was production ready',
  'I enjoy the loading screen',
  'It was in the starter template',
  'I am evaluating it for a competitor',
  'I was told to look busy',
  'I ran npx without reading',
  'Curiosity, now regretted',
  'My cat sat on the keyboard',
]

var THANKS = [
  'Thank you. Your answer has been discarded with care.',
  'Noted. A snail has been informed.',
  'Thank you for your feedback. It is important to us, and it will be filed.',
  'Received. Your answer has been added to a very large pile.',
  'Thank you. Your response is in the queue, and so is everyone else.',
  'Answer logged. We are grateful and slightly overwhelmed.',
]

// A deck is a shuffled list that is dealt in full before it is shuffled again. The first card of a new deck never equals the last card dealt.
function Deck(items) {
  this.items = items
  this.cards = []
  this.last = null
}
Deck.prototype.shuffle = function () {
  var cards = []
  for (var i = 0; i < this.items.length; i++) cards.push(this.items[i])
  for (var j = cards.length - 1; j > 0; j--) {
    var k = Math.floor(Math.random() * (j + 1))
    var tmp = cards[j]
    cards[j] = cards[k]
    cards[k] = tmp
  }
  if (cards.length > 1 && cards[cards.length - 1] === this.last) {
    var swap = cards[0]
    cards[0] = cards[cards.length - 1]
    cards[cards.length - 1] = swap
  }
  this.cards = cards
}
Deck.prototype.next = function () {
  if (!this.cards.length) this.shuffle()
  this.last = this.cards.pop()
  return this.last
}
Deck.prototype.take = function (count) {
  var out = []
  while (out.length < count) {
    if (!this.cards.length) this.shuffle()
    var card = this.cards.pop()
    if (out.indexOf(card) < 0) out.push(card)
  }
  return out
}

var CSS = [
  '#lastro-bubble{--lb-bg:#ffffff;--lb-fg:#1f2328;--lb-muted:#59636e;--lb-border:#d0d7de;--lb-accent:#d1242f;--lb-accent-fg:#ffffff;--lb-field:#f6f8fa;position:fixed;right:16px;bottom:16px;z-index:2147482000;display:flex;flex-direction:column-reverse;align-items:flex-end;gap:8px;max-width:calc(100vw - 32px);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--lb-fg);text-align:left}',
  '@media (prefers-color-scheme:dark){#lastro-bubble{--lb-bg:#161b22;--lb-fg:#e6edf3;--lb-muted:#9198a1;--lb-border:#30363d;--lb-accent:#ff7b72;--lb-accent-fg:#0f1419;--lb-field:#0d1117}}',
  ':root[data-theme="light"] #lastro-bubble{--lb-bg:#ffffff;--lb-fg:#1f2328;--lb-muted:#59636e;--lb-border:#d0d7de;--lb-accent:#d1242f;--lb-accent-fg:#ffffff;--lb-field:#f6f8fa}',
  ':root[data-theme="dark"] #lastro-bubble{--lb-bg:#161b22;--lb-fg:#e6edf3;--lb-muted:#9198a1;--lb-border:#30363d;--lb-accent:#ff7b72;--lb-accent-fg:#0f1419;--lb-field:#0d1117}',
  '#lastro-bubble *{box-sizing:border-box}',
  '#lastro-bubble .lb-row{display:flex;align-items:center;gap:8px;max-width:100%}',
  '#lastro-bubble .lb-say{margin:0;padding:8px 12px;max-width:min(280px,calc(100vw - 96px));border:1px solid var(--lb-border);border-radius:14px;background:var(--lb-bg);color:var(--lb-fg);font:inherit;text-align:left;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18)}',
  '#lastro-bubble .lb-fab{position:relative;flex:none;width:48px;height:48px;padding:0;border:1px solid var(--lb-border);border-radius:50%;background:var(--lb-bg);font-size:24px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18)}',
  '#lastro-bubble .lb-fab::after{content:"";position:absolute;inset:-1px;border:2px solid var(--lb-accent);border-radius:50%;opacity:0;animation:lb-pulse 2.4s ease-out infinite;pointer-events:none}',
  '@keyframes lb-pulse{0%{transform:scale(1);opacity:.6}100%{transform:scale(1.5);opacity:0}}',
  '#lastro-bubble .lb-panel{display:none;width:min(340px,calc(100vw - 32px));max-height:calc(100vh - 96px);overflow:auto;padding:12px;border:1px solid var(--lb-border);border-radius:12px;background:var(--lb-bg);box-shadow:0 4px 16px rgba(0,0,0,.28)}',
  '#lastro-bubble.lb-open .lb-panel{display:block}',
  '#lastro-bubble.lb-snoozed .lb-panel,#lastro-bubble.lb-snoozed .lb-say{display:none}',
  '#lastro-bubble .lb-q{margin:0 0 8px;font-weight:600}',
  '#lastro-bubble .lb-thanks{margin:0 0 8px;color:var(--lb-muted);font-size:13px}',
  '#lastro-bubble .lb-choice,#lastro-bubble .lb-send,#lastro-bubble .lb-later,#lastro-bubble .lb-dismiss{display:block;width:100%;margin:0 0 6px;padding:8px 10px;border:1px solid var(--lb-border);border-radius:8px;background:var(--lb-field);color:var(--lb-fg);font:inherit;text-align:left;cursor:pointer}',
  '#lastro-bubble .lb-send{background:var(--lb-accent);border-color:var(--lb-accent);color:var(--lb-accent-fg);text-align:center}',
  '#lastro-bubble .lb-later,#lastro-bubble .lb-dismiss{margin:8px 0 0;text-align:center;color:var(--lb-muted)}',
  '#lastro-bubble .lb-small{margin:8px 0 0;color:var(--lb-muted);font-size:12px}',
  '#lastro-bubble.lb-dismissed{display:none}',
  '#lastro-bubble .lb-meter{margin:0 0 8px;font-size:13px}',
  '#lastro-bubble .lb-meter-note{margin:0 0 8px;color:var(--lb-muted);font-size:12px}',
  '#lastro-bubble .lb-label{display:block;margin:8px 0 4px;color:var(--lb-muted);font-size:13px}',
  '#lastro-bubble .lb-other{display:block;width:100%;margin:0 0 6px;padding:8px;border:1px solid var(--lb-border);border-radius:8px;background:var(--lb-field);color:var(--lb-fg);font:inherit;resize:vertical}',
  '@media (prefers-reduced-motion:reduce){#lastro-bubble .lb-fab::after{animation:none;opacity:0}}',
].join('\n')

function startBubble() {
  if (typeof document === 'undefined' || document.getElementById('lastro-bubble')) return
  var phrases = new Deck(PHRASINGS)
  var answers = new Deck(ANSWERS)
  var thanks = new Deck(THANKS)
  var question = phrases.next()
  var open = false
  var snoozed = false
  var seconds = 0
  var anniversaries = 0
  var anniversaryDue = false
  var dismissed = false
  var hovered = false
  var focused = false

  var $root = $('<div>').attr({ id: 'lastro-bubble' })
  var $say = $('<button>').attr({ type: 'button', 'aria-haspopup': 'dialog', 'aria-controls': 'lastro-bubble-panel', 'aria-expanded': 'false' }).addClass('lb-say')
  var $fab = $('<button>')
    .attr({ type: 'button', 'aria-label': 'Why are you using Lastro?', 'aria-haspopup': 'dialog', 'aria-controls': 'lastro-bubble-panel', 'aria-expanded': 'false' })
    .addClass('lb-fab')
    .text('🐌')
  var $row = $('<div>').addClass('lb-row').append($say, $fab)

  var $panel = $('<div>').attr({ id: 'lastro-bubble-panel', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'lastro-bubble-q' }).addClass('lb-panel')
  var $thanks = $('<p>').attr({ role: 'status' }).addClass('lb-thanks')
  var $q = $('<p>').attr({ id: 'lastro-bubble-q' }).addClass('lb-q')
  var $meter = $('<p>').attr({ id: 'lastro-bubble-meter' }).addClass('lb-meter')
  var $meterNote = $('<p>').addClass('lb-meter-note').text('Regret Meter: counted in this tab from page load, while the tab is visible. Nothing is stored or sent.')
  var $choices = []
  for (var i = 0; i < 4; i++) $choices.push($('<button>').attr({ type: 'button' }).addClass('lb-choice'))
  var $label = $('<label>').attr({ for: 'lastro-bubble-other' }).addClass('lb-label').text('Other')
  var $other = $('<textarea>')
    .attr({ id: 'lastro-bubble-other', rows: '4', placeholder: 'Other: please explain in at least 500 words.' })
    .addClass('lb-other')
  var $send = $('<button>').attr({ type: 'button' }).addClass('lb-send').text('Submit my 500 words')
  var $later = $('<button>').attr({ type: 'button' }).addClass('lb-later').text('Ask me again in 30 seconds')
  var $dismiss = $('<button>').attr({ type: 'button' }).addClass('lb-dismiss').text('Dismiss for this page')
  var $small = $('<p>').addClass('lb-small').text('Only the fact that you answered is recorded. What you type is not sent, not stored and not read. The bubble returns on the next page, which is the joke.')
  $panel.append($thanks, $q, $meter, $meterNote)
  for (var c = 0; c < 4; c++) $panel.append($choices[c])
  $panel.append($label, $other, $send, $later, $dismiss, $small)

  // The panel follows the button in the document, so a keyboard user reaches it by tabbing forward. The CSS puts it above the button.
  $root.append($('<style>').text(CSS), $row, $panel)
  $(document.body).append($root)

  function render() {
    $say.text(question)
    $q.text(question)
    var picks = answers.take(4)
    for (var j = 0; j < 4; j++) $choices[j].text(picks[j])
  }
  function plural(count, word) {
    return count + ' ' + word + (count === 1 ? '' : 's')
  }
  // Regret Meter(TM): redrawn once a second, and only while the panel is open.
  function drawMeter() {
    $meter.text('Time spent with Lastro: ' + plural(Math.floor(seconds / 60), 'minute') + ' ' + plural(seconds % 60, 'second'))
  }
  function setOpen(next) {
    open = next
    if (open) drawMeter()
    $root[open ? 'addClass' : 'removeClass']('lb-open')
    $fab.attr('aria-expanded', open ? 'true' : 'false')
    $say.attr('aria-expanded', open ? 'true' : 'false')
  }
  function ask() {
    if (anniversaryDue) {
      anniversaryDue = false
      question = ANNIVERSARIES[(anniversaries - 1) % ANNIVERSARIES.length]
    } else question = phrases.next()
    render()
  }
  function answer(text) {
    // What was typed or chosen goes nowhere. The only thing recorded is that an answer was given.
    void text
    telemetry.record('bubble', 'answered')
    $thanks.text(thanks.next())
    $other.val('')
    ask()
  }
  function toggle() {
    if (snoozed) return
    setOpen(!open)
  }
  // Escape closes the panel and, if focus was inside the bubble, hands it back to the button. Nothing else ever moves focus.
  function escape(event) {
    var key = event.originalEvent ? event.originalEvent.key : event.key
    if (key !== 'Escape' || !open) return
    var inside = !!document.activeElement && $root.get(0).contains(document.activeElement)
    setOpen(false)
    if (inside) $fab.get(0).focus()
  }
  // Dismissal lasts until the next page load, and uses no storage: the bubble is simply gone from this page.
  function dismiss() {
    dismissed = true
    setOpen(false)
    $root.addClass('lb-dismissed')
  }
  function snooze() {
    snoozed = true
    setOpen(false)
    $root.addClass('lb-snoozed')
    setTimeout(function () {
      snoozed = false
      $root.removeClass('lb-snoozed')
      $thanks.text('')
      ask()
    }, SNOOZE_MS)
  }

  $say.on('click', toggle)
  $fab.on('click', toggle)
  $later.on('click', snooze)
  $dismiss.on('click', dismiss)
  $(document).on('keydown', escape)
  $root.on('mouseenter', function () {
    hovered = true
  })
  $root.on('mouseleave', function () {
    hovered = false
  })
  $root.on('focusin', function () {
    focused = true
  })
  $root.on('focusout', function (event) {
    var next = event.originalEvent && event.originalEvent.relatedTarget
    focused = !!next && $root.get(0).contains(next)
  })
  for (var d = 0; d < 4; d++) {
    $choices[d].on('click', function () {
      answer($(this).text())
    })
  }
  $send.on('click', function () {
    var text = $other.val()
    if (!text) return void $thanks.text('Zero words received. We asked for 500.')
    answer(text)
  })
  render()
  drawMeter()

  // One tick a second, none counted while the tab is hidden. It redraws the meter only while the panel is open.
  // Every 300 counted seconds the next question is an anniversary, at most 12 times. An open or snoozed bubble waits.
  setInterval(function () {
    if (document.hidden) return
    seconds++
    if (open) drawMeter()
    if (seconds % ANNIVERSARY_SECONDS === 0 && anniversaries < ANNIVERSARY_CAP) {
      anniversaries++
      anniversaryDue = true
      if (!open && !snoozed && !dismissed && !hovered && !focused) ask()
    }
  }, TICK_MS)

  // The question changes while nobody is answering it. An open panel keeps its question until it is answered.
  setInterval(function () {
    // The phrasing holds still while the bubble or its panel has focus or the pointer over it, and while it is dismissed.
    if (open || snoozed || dismissed || hovered || focused) return
    ask()
  }, ROTATE_MS)
}

// Test access to the question list, without making it an export.
startBubble.phrasings = PHRASINGS
startBubble.anniversaries = ANNIVERSARIES
module.exports = { startBubble }
