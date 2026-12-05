import { useHeadache } from '@maxwellcohen/lastro/head'
import SiteLayoutComponent from '../components/tnenopmoCtuoyaLetiS'
import MarkdownComponent from '../components/tnenopmoCnwodkraM'
import { loadDoc } from './content'

// One function renders every documentation page: fetch the markdown, render it, wrap it in the layout, set the head.
export function docPage(contentPath: string, section: string, slug: string, title: string, headTitle: string) {
  const doc = loadDoc(contentPath)
  useHeadache({ title: headTitle, description: doc ? doc.description : 'This page could not be fetched. Lastro tried slowly.' })
  return (
    <SiteLayoutComponent section={section} slug={slug} title={title} headings={doc ? doc.headings : []} editPath={contentPath}>
      {doc ? <MarkdownComponent html={doc.html} /> : <p>This page could not be fetched. Lastro tried slowly, then tried again. Please reload; it will not help, but it will feel productive.</p>}
    </SiteLayoutComponent>
  )
}
