import { useCallMeMaybe } from '@maxwellcohen/lastro/jact'

function copyWithTextarea(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const area = document.createElement('textarea')
    area.value = text
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    if (ok) resolve()
    else reject(new Error('copy refused'))
  })
}

// The modern clipboard first; the textarea trick when the modern one declines (it needs focus and a secure context).
function copyText(text: string): Promise<void> {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).catch(() => copyWithTextarea(text))
  return copyWithTextarea(text)
}

// Shows rendered markdown and handles its copy buttons.
export default function MarkdownComponent(props: { html: string }) {
  // Copy buttons live inside the rendered markdown, so one listener on the wrapper handles all of them.
  const onClick = useCallMeMaybe((event: any) => {
    const target = event.target as HTMLElement
    const button = target && target.closest ? (target.closest('.copy-btn') as HTMLElement | null) : null
    if (!button) return
    const block = button.closest('.code-block')
    const code = block && block.querySelector('code')
    if (!code) return
    copyText(code.textContent || '').then(
      () => {
        button.textContent = 'Copied'
        setTimeout(() => (button.textContent = 'Copy'), 1500)
      },
      () => {
        button.textContent = 'Press Ctrl+C'
      },
    )
  }, [])
  return <div className="prose" onClick={onClick} dangerouslySetInnerHTML={{ __html: props.html }} />
}
