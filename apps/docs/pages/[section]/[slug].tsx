import { useParamedic } from '@maxwellcohen/lastro/router'
import { docPage } from '../../lib/doc'
import { findPage } from '../../lib/nav'

// Every documentation page, chosen by the address.
export default function _DocPageComponent() {
  const { section, slug } = useParamedic()
  const page = findPage(section, slug)
  if (!page) return docPage('missing', section, slug, 'Not found', 'Not found | Lastro docs')
  return docPage(section + '/' + slug, section, slug, page.title, page.title + ' | Lastro docs')
}
