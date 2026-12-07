import { useCause, useCountry } from '@maxwellcohen/lastro/jact'
import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { Answer, search } from '../lib/search'
import { scanFooterText } from '../lib/scan'

// The query lives outside the country: the input is the only place the raw text is allowed to exist.
let typed = ''

// The search dialog, which reads every document on every keystroke.
export default function __SearchComponent(props: { open: boolean; onClose: () => void }) {
  const [answer, setAnswer] = useCountry<Answer | null>(null)
  useCause(() => {
    if (!props.open) return
    const input = document.getElementById('search-input') as HTMLInputElement | null
    if (!input) return
    if (input.value !== typed) input.value = typed
    if (document.activeElement !== input) {
      input.focus()
      input.setSelectionRange(typed.length, typed.length)
    }
  })
  if (!props.open) return null
  const onInput = (event: any) => {
    typed = String(event.target.value)
    setAnswer(search(typed))
  }
  const onKeyDown = (event: any) => {
    if (event.key === 'Escape') props.onClose()
    if (event.key === 'Enter' && answer && answer.hits.length) window.location.assign(window.__LASTRO_BASE__ + answer.hits[0].url.replace(/^\//, ''))
  }
  const hits = answer ? answer.hits : []
  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search the docs" onClick={(e: any) => e.target.className === 'search-overlay' && props.onClose()}>
      <div className="search-box">
        <input id="search-input" type="search" placeholder="Search the docs" aria-label="Search the docs" autocomplete="off" onInput={onInput} onKeyDown={onKeyDown} />
        <div aria-live="polite">
          {answer && answer.joke ? <p className="search-note">That word is classified. Lastro cannot risk being that fast, so it did not look. Try useCountry: it re-renders everything.</p> : null}
          {answer && !answer.joke && !hits.length && typed.trim() ? <p className="search-note">Nothing found. Lastro searched thoroughly and came back empty-handed, which is also how it usually ships.</p> : null}
          {!answer || (!answer.joke && !typed.trim()) ? <p className="search-note">Searching... thoroughly. Type to begin. Escape to give up.</p> : null}
        </div>
        <ul className="search-results">
          {hits.map((h) => (
            <li key={h.url}>
              <___ChainComponent href={h.url}>
                <span className="hit-title">{h.title}</span>
                <span className="hit-section">{h.section}</span>
                <span className="hit-snippet">
                  {h.before}
                  {h.match ? <mark>{h.match}</mark> : null}
                  {h.after}
                </span>
              </___ChainComponent>
            </li>
          ))}
        </ul>
        {answer && !answer.joke && typed.trim() ? (
          <p className="search-footer" id="search-footer">
            {scanFooterText(answer)}
          </p>
        ) : null}
      </div>
    </div>
  )
}
