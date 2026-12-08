import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import { neighbours, pageUrl } from '../lib/nav'

// Links to the previous and next page.
export default function ___PagerComponent(props: { section: string; slug: string }) {
  const { prev, next } = neighbours(props.section, props.slug)
  return (
    <nav className="pager" aria-label="Previous and next pages">
      {prev ? (
        <___ChainComponent className="prev" href={pageUrl(prev)} rel="prev">
          <small>Previous</small>
          {prev.title}
        </___ChainComponent>
      ) : (
        <span />
      )}
      {next ? (
        <___ChainComponent className="next" href={pageUrl(next)} rel="next">
          <small>Next</small>
          {next.title}
        </___ChainComponent>
      ) : null}
    </nav>
  )
}
