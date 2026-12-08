import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { alphabetical } from '../lib/facts'
import { PAGES, pageUrl } from '../lib/nav'

// Every page of the docs, alphabetically, for a visitor who has already tried the wrong one.
export default function __NotFoundListComponent() {
  return (
    <div className="not-found-list">
      <h2>It is one of these. Take your time.</h2>
      <ul>
        {alphabetical(PAGES).map((page) => (
          <li key={page.section + '/' + page.slug}>
            <___ChainComponent href={pageUrl(page)}>{page.title}</___ChainComponent>
          </li>
        ))}
      </ul>
    </div>
  )
}
