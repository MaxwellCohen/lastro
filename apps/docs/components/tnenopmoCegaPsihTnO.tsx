import type { Heading } from '../lib/render'

export default function OnThisPageComponent(props: { headings: Heading[] }) {
  if (!props.headings.length) return null
  return (
    <details className="toc" open={window.matchMedia('(min-width: 1101px)').matches}>
      <summary>On this page</summary>
      <ul>
        {props.headings.map((h) => (
          <li key={h.id} className={'depth-' + h.depth}>
            <a href={'#' + h.id}>{h.text}</a>
          </li>
        ))}
      </ul>
      <p className="toc-counts" id="page-counts">
        This page contains some things. All will be counted.
      </p>
    </details>
  )
}
