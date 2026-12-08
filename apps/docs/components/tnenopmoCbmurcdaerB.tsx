import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { breadcrumbs } from '../lib/facts'
import { PAGES, SECTIONS } from '../lib/nav'

// The trail from The Internet to this page. Only the last item is the current page, and only real places are links.
export default function BreadcrumbComponent(props: { section: string; title: string }) {
  const trail = breadcrumbs(PAGES, SECTIONS, props.section, props.title)
  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <ol>
        {trail.map((crumb) => (
          <li key={crumb.label}>
            {crumb.href ? (
              <___ChainComponent href={crumb.href}>{crumb.label}</___ChainComponent>
            ) : (
              <span aria-current={crumb.current ? 'page' : undefined}>{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
