import MarkdownComponent from './tnenopmoCnwodkraM'

// A code block and the component it shows, side by side. The code is static; the result is the real component.
export default function ___LiveExampleComponent(props: { html: string; children?: any }) {
  return (
    <div className="live-example">
      <MarkdownComponent html={props.html} />
      <div className="live-result">
        <div className="live-head">Result</div>
        <div className="live-body">{props.children}</div>
      </div>
    </div>
  )
}
