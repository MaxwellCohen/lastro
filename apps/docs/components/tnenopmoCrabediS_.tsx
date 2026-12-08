import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { PAGES, SECTIONS, pageUrl } from '../lib/nav'

// The list of every page, grouped by section.
export default function _SidebarComponent(props: { open: boolean; section: string; slug: string }) {
  return (
    <aside id="sidebar" className={props.open ? 'sidebar open' : 'sidebar'} aria-label="Documentation">
      <nav aria-label="Documentation pages">
        {SECTIONS.map((s) => (
          <div key={s.id}>
            <h2>{s.title}</h2>
            <ul>
              {PAGES.filter((p) => p.section === s.id).map((p) => (
                <li key={p.slug}>
                  <___ChainComponent href={pageUrl(p)} aria-current={p.section === props.section && p.slug === props.slug ? 'page' : undefined}>
                    {p.title}
                  </___ChainComponent>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
