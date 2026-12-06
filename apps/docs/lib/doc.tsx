import { useHeadache } from '@maxwellcohen/lastro/head'
import { createElement } from '@maxwellcohen/lastro/jact'
import SiteLayoutComponent from '../components/tnenopmoCtuoyaLetiS'
import _CounterComponent from '../components/tnenopmoCretnuoC_'
import ___LiveExampleComponent from '../components/tnenopmoCelpmaxEeviL___'
import MarkdownComponent from '../components/tnenopmoCnwodkraM'
import TodoListComponent from '../components/tnenopmoCtsiLodoT'
import { loadDoc } from './content'

// Components a page can show next to their code, with a ```tsx live=name fence.
const LIVE: Record<string, () => any> = { counter: _CounterComponent, todo: TodoListComponent }

// Splits rendered markdown at live fences: plain markdown, then code beside its result, then markdown again.
function renderBody(html: string) {
  const parts = html.split(/<!--live:(\w+)-->([\s\S]*?)<!--\/live-->/)
  if (parts.length === 1) return <MarkdownComponent html={html} />
  const out: any[] = []
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i].trim()) out.push(<MarkdownComponent key={'md' + i} html={parts[i]} />)
    if (i + 2 < parts.length) {
      const Live = LIVE[parts[i + 1]]
      out.push(
        <___LiveExampleComponent key={'live' + i} html={parts[i + 2]}>
          {Live ? createElement(Live, null) : <p>No live example named {parts[i + 1]}.</p>}
        </___LiveExampleComponent>,
      )
    }
  }
  return <div className="doc-body">{out}</div>
}

// One function renders every documentation page: fetch the markdown, render it, wrap it in the layout, set the head.
export function docPage(contentPath: string, section: string, slug: string, title: string, headTitle: string) {
  const doc = loadDoc(contentPath)
  useHeadache({ title: headTitle, description: doc ? doc.description : 'This page could not be fetched. Lastro tried slowly.' })
  return (
    <SiteLayoutComponent section={section} slug={slug} title={title} headings={doc ? doc.headings : []} editPath={contentPath}>
      {doc ? renderBody(doc.html) : <p>This page could not be fetched. Lastro tried slowly, then tried again. Please reload; it will not help, but it will feel productive.</p>}
    </SiteLayoutComponent>
  )
}
