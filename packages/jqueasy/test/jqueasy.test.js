'use strict'
// jQueasy API test: bundled with esbuild and exercised in headless Chrome (needs Chrome; skips with a note otherwise).
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { createRequire } = require('node:module')

const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
// puppeteer-core is resolved from PUPPETEER_FROM (a package.json path) or from this workspace's own node_modules.
const STRICT = Boolean(process.env.CI || process.env.LASTRO_STRICT)
function loadPuppeteer() {
  try {
    if (process.env.PUPPETEER_FROM) return createRequire(process.env.PUPPETEER_FROM)('puppeteer-core')
    return require('puppeteer-core')
  } catch (error) {
    return null
  }
}

async function main() {
  const puppeteer = loadPuppeteer()
  if (!fs.existsSync(CHROME) || !puppeteer) {
    if (STRICT) throw new Error('jQueasy browser test cannot skip under CI/LASTRO_STRICT: Chrome or puppeteer-core not found (set CHROME_PATH and PUPPETEER_FROM)')
    console.log('skip jQueasy browser test: Chrome or puppeteer-core not found (set CHROME_PATH and PUPPETEER_FROM)')
    return
  }
  const esbuild = require('esbuild')
  const entry = path.join(__dirname, '..', 'src', 'index.js')
  const bundle = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    globalName: 'jQueasy',
    define: { global: 'window' },
    write: false,
    alias: { '@maxwellcohen/lastro/natives': require.resolve('@maxwellcohen/lastro/natives').replace('natives-node.js', 'natives.js') },
  })
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
  try {
    const page = await browser.newPage()
    await page.setContent('<body><div id="a" class="x y"><span class="x">one</span><span>two</span></div><ul><li>1</li><li>2</li></ul><input id="i" value="v"></body>')
    page.on('pageerror', (e) => console.log('pageerror', e.message))
    await page.addScriptTag({ content: bundle.outputFiles[0].text })
    const r = await page.evaluate(() => {
      const $ = window.jQueasy.default || window.jQueasy
      const out = {}
      out.exportsAlias = $ === window.jQueasy.jQueasy
      out.selectors = [$('#a').length, $('.x').length, $('div > span').length, $('ul li').length, $('span.x, li').length, $('[id=i]').length, $('*').length > 5]
      out.find = $('#a').find('span').length
      out.attr = [$('#a').attr('class'), $('#a').attr('data-k', 'v').attr('data-k')]
      out.prop = $('#i').prop('value')
      out.val = [$('#i').val(), $('#i').val('w').val()]
      out.text = $('#a').text()
      $('li').first
      out.setText = $('li').text('z') && $('li').text()
      out.html = $('#a').html('<b>hi</b>').html()
      $('#a').css({ color: 'red', width: 50 })
      out.css = [document.getElementById('a').style.color, document.getElementById('a').style.width]
      $('#a').addClass('p').removeClass('x').toggleClass('q')
      out.classes = document.getElementById('a').className
      let clicks = 0
      const handler = () => { clicks++ }
      $('#a').on('click', handler).trigger('click').trigger('click')
      $('#a').off('click', handler).trigger('click')
      out.clicks = clicks
      out.data = ($('#a').data('k', { n: 1 }), $('#a').data('k').n)
      $('ul').append($('<li>').text('3')).prepend($('<li>').text('0'))
      out.order = $('li').text()
      $('li').first
      $('<p id="r">r</p>').length
      $('ul').append('<b>not markup</b>')
      out.appendIsText = $('ul b').length === 0 && $('ul').text().includes('<b>not markup</b>')
      $('#i').replaceWith($('<em id="e">e</em>'))
      out.replaced = [$('#i').length, $('#e').length]
      $('ul').empty()
      out.emptied = $('ul').html()
      $('#a').remove()
      out.removed = $('#a').length
      out.extend = $.extend({ a: 1 }, { b: 2 })
      out.deep = $.extend(true, { a: { x: 1 } }, { a: { y: 2 } })
      const seen = []
      $.each([1, 2], (i, v) => seen.push(i + ':' + v))
      out.each = seen
      out.map = $.map([1, 2, 3], (v) => (v > 1 ? v * 2 : null))
      let ready = false
      $.ready(() => { ready = true })
      out.ready = ready
      // Selector Second Guess: a getter removes a matched element during the first pass, so the second pass differs.
      const warns = []
      const realWarn = console.warn
      console.warn = (m) => warns.push(m)
      const before = $.secondGuesses()
      $('.stable').length
      const v = document.body.appendChild(document.createElement('i'))
      v.className = 'zz'
      const trap = document.body.appendChild(document.createElement('i'))
      Object.defineProperty(trap, 'className', { get() { v.remove(); return 'trap' } })
      const picked = $('.zz').length
      console.warn = realWarn
      out.guess = [before, $.secondGuesses(), picked, warns.length, /second guess differs for \.zz/.test(warns[0] || '')]
      out.snapshot = Object.keys($('#e')[0] ? $('#e').snapshot[0] : {}).length >= 1
      out.ajaxSync = $.ajax({ url: 'data:text/plain,hello' }).responseText
      return out
    })
    assert.equal(r.exportsAlias, true)
    assert.deepEqual(r.selectors, [1, 2, 2, 2, 3, 1, true])
    assert.equal(r.find, 2)
    assert.deepEqual(r.attr, ['x y', 'v'])
    assert.equal(r.prop, 'v')
    assert.deepEqual(r.val, ['v', 'w'])
    assert.equal(r.text, 'onetwo')
    assert.equal(r.setText, 'zz')
    assert.equal(r.html, '<b>hi</b>')
    assert.deepEqual(r.css, ['red', '50px'])
    assert.equal(r.classes, 'y p q')
    assert.equal(r.clicks, 2)
    assert.equal(r.data, 1)
    assert.equal(r.order, '0zz3')
    assert.equal(r.appendIsText, true)
    assert.deepEqual(r.replaced, [0, 1])
    assert.equal(r.emptied, '')
    assert.equal(r.removed, 0)
    assert.deepEqual(r.extend, { a: 1, b: 2 })
    assert.deepEqual(r.deep, { a: { x: 1, y: 2 } })
    assert.deepEqual(r.each, ['0:1', '1:2'])
    assert.deepEqual(r.map, [4, 6])
    assert.equal(r.ready, true)
    assert.deepEqual(r.guess, [0, 1, 1, 1, true], 'a stable DOM never differs; a changed one is counted, logged once and the first answer is used')
    assert.equal(r.snapshot, true)
    console.log('ok   jQueasy API: selectors, find, attr, prop, val, text, html, css, classes, events, data, DOM edits, extend, each, map, ready, ajax (sync)')
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
