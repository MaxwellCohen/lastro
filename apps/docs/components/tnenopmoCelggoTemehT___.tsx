import type { Theme } from '../lib/theme'

// The button that switches between light and dark.
export default function ___ThemeToggleComponent(props: { theme: Theme; onToggle: () => void }) {
  const next = props.theme === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" id="theme-toggle" className="btn" aria-label={'Theme: ' + props.theme + '. Switch to the ' + next + ' theme.'} onClick={props.onToggle}>
      <span className="label">{props.theme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
      <span className="short" aria-hidden="true">
        {props.theme === 'dark' ? '\u263E' : '\u2600'}
      </span>
    </button>
  )
}
