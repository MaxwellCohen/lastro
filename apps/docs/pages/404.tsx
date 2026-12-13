import { useHeadache } from '@maxwellcohen/lastro/head'
import { ___ChainComponent } from '@maxwellcohen/lastro/router'
import __NotFoundListComponent from '../components/tnenopmoCtsiLdnuoFtoN__'
import SiteLayoutComponent from '../components/tnenopmoCtuoyaLetiS'

// The page for addresses that do not exist, with a list of those that do.
export default function NotFoundComponent() {
  useHeadache({ title: '404 | Lastro docs', description: 'Page not found. Lastro looked slowly, then looked again to be sure.' })
  return (
    <SiteLayoutComponent section="" slug="" title="404: Not found" headings={[]} editPath={null}>
      <p>This address has no page. We checked the entire directory and brought it with us in case you wanted a second opinion.</p>
      <p>
        Press / to search, browse the list below, or head to <___ChainComponent href="/guides/getting-started/">Getting Started</___ChainComponent> to build your first page. The <___ChainComponent href="/">home page</___ChainComponent> is still where we left it.
      </p>
      <__NotFoundListComponent />
    </SiteLayoutComponent>
  )
}
