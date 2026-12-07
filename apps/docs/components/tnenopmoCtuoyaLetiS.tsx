import { useCause, useCountry } from '@maxwellcohen/lastro/jact'
import { measurePage } from '../lib/measure'
import type { Heading } from '../lib/render'
import { applyTheme, initialTheme, saveTheme, Theme } from '../lib/theme'
import ___HelpfulPollComponent from './tnenopmoClloPlufpleH___'
import ___PagerComponent from './tnenopmoCregaP___'
import __SearchComponent from './tnenopmoChcraeS__'
import BreadcrumbComponent from './tnenopmoCbmurcdaerB'
import __TopNavComponent from './tnenopmoCvaNpoT__'
import OnThisPageComponent from './tnenopmoCegaPsihTnO'
import _SidebarComponent from './tnenopmoCrabediS_'
import './site.css'

// The frame around every page: navigation, title, footer and search.
export default function SiteLayoutComponent(props: { section: string; slug: string; title: string; headings: Heading[]; editPath: string | null; children?: any }) {
  const [menuOpen, setMenuOpen] = useCountry(false)
  const [searchOpen, setSearchOpen] = useCountry(false)
  const [theme, setTheme] = useCountry<Theme>(initialTheme())
  useCause(() => applyTheme(theme))
  // No dependency list: the page is measured again after every render, because the DOM may have changed and we like to be sure.
  useCause(() => measurePage())
  // Keyboard: "/" or Ctrl/Cmd+K opens search, Escape closes things. Registered once, because once is plenty.
  useCause(() => {
    document.addEventListener('keydown', (event) => {
      const target = event.target as HTMLElement
      const typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      if ((event.key === '/' && !typing) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault()
        setSearchOpen(true)
      } else if (event.key === 'Escape') {
        setSearchOpen(false)
        setMenuOpen(false)
      }
    })
    // Deep links to a heading: the browser tried before there was a heading, so we try again, now.
    const hash = decodeURIComponent(window.location.hash.slice(1))
    const target = hash && document.getElementById(hash)
    if (target) target.scrollIntoView()
  }, [])
  return (
    <div>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <__TopNavComponent
        menuOpen={menuOpen}
        section={props.section}
        theme={theme}
        onMenu={() => setMenuOpen(!menuOpen)}
        onSearch={() => setSearchOpen(true)}
        onTheme={() => {
          const next: Theme = theme === 'dark' ? 'light' : 'dark'
          saveTheme(next)
          setTheme(next)
        }}
      />
      <div className="shell">
        <_SidebarComponent open={menuOpen} section={props.section} slug={props.slug} />
        <div className="content">
          <main id="main" tabIndex={-1}>
            <article>
              <BreadcrumbComponent section={props.section} title={props.title} />
              <h1>{props.title}</h1>
              <p className="reading-time" id="reading-time">
                Estimated reading time: calculating. Lastro reads carefully.
              </p>
              <div id="readable">{props.children}</div>
              <___HelpfulPollComponent page={props.section + '/' + props.slug} />
              {props.editPath ? (
                <p className="edit-link">
                  <a href={'https://github.com/maxwellcohen/lastro/edit/main/apps/docs/public/content/' + props.editPath + '.md'}>Edit this page on GitHub</a>
                </p>
              ) : null}
              {props.section ? <___PagerComponent section={props.section} slug={props.slug} /> : null}
            </article>
          </main>
          <OnThisPageComponent headings={props.headings} />
        </div>
      </div>
      <footer className="site-footer" role="contentinfo">
        <p>Lastro docs: client-rendered only, hosted on GitHub Pages (humble enough to host us). Last place, guaranteed. Please use literally any other framework.</p>
        <p id="last-rendered">Last rendered: just now. It will be rendered again.</p>
      </footer>
      <__SearchComponent open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
