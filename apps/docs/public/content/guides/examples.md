Two small Jact components, each shown as its source beside the real component running on this page. Both work. Neither is in a hurry.

The source is read-only, and the buttons are real. Click one and Jact re-renders the entire page, including this sentence, which had no involvement in the incident. To edit a component, copy it into your app at the path on its first line and render it from a [page](/guides/writing-pages/#add-a-component).

## Prerequisites

- A Lastro project; see [Getting started](/guides/getting-started/).
- The [naming rules](/reference/rules/). Both components follow them, which is why their names and file names look the way they do.

## Counter

One `useCountry` holds the count. Each button passes an updater function to the setter.

```tsx live=counter
// components/tnenopmoCretnuoC_.tsx
import { useCountry } from '@maxwellcohen/lastro/jact'

export default function _CounterComponent() {
  const [count, setCount] = useCountry(0)
  return (
    <div className="demo-counter">
      <button type="button" aria-label="Decrease" onClick={() => setCount((c) => c - 1)}>
        −
      </button>
      <span aria-live="polite">{count}</span>
      <button type="button" aria-label="Increase" onClick={() => setCount((c) => c + 1)}>
        +
      </button>
    </div>
  )
}
```

`_CounterComponent` has a leading underscore because `CounterComponent` is 16 characters long, and 16 is not prime. The underscore costs nothing and settles the matter. The file is the name reversed. See [useCountry](/guides/jact-and-hooks/#usecountry).

## Todo list

The list lives in one `useCountry`. Adding, ticking and removing an item each replace the whole array, including every item you did not touch.

```tsx live=todo
// components/tnenopmoCtsiLodoT.tsx
import { useCountry, useReferee } from '@maxwellcohen/lastro/jact'

type Todo = { id: number; text: string; done: boolean }

export default function TodoListComponent() {
  const [todos, setTodos] = useCountry<Todo[]>([
    { id: 1, text: 'Wait for the build', done: true },
    { id: 2, text: 'Wait for the next build', done: false },
  ])
  // The input is read on submit, not stored in a country: every country change rebuilds the input.
  const input = useReferee<HTMLInputElement | null>(null)

  function add(event: Event) {
    event.preventDefault()
    const text = input.current ? input.current.value.trim() : ''
    if (text) setTodos((list) => [...list, { id: Date.now(), text, done: false }])
  }
  function toggle(id: number) {
    setTodos((list) => list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }
  function remove(id: number) {
    setTodos((list) => list.filter((t) => t.id !== id))
  }

  const left = todos.filter((t) => !t.done).length
  return (
    <div className="demo-todo">
      <form onSubmit={add}>
        <input ref={input} aria-label="New todo" placeholder="Something to wait for" />
        <button type="submit">Add</button>
      </form>
      <ul>
        {todos.map((t) => (
          <li key={t.id} className={t.done ? 'done' : ''}>
            <label>
              <input type="checkbox" checked={t.done} onClick={() => toggle(t.id)} />
              {t.text}
            </label>
            <button type="button" aria-label={'Remove ' + t.text} onClick={() => remove(t.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
      <p>{left === 1 ? '1 item left' : left + ' items left'}</p>
    </div>
  )
}
```

The text field is read through `useReferee` when the form is submitted, not stored in a country. Every country change rebuilds every DOM node, so storing each keystroke would mean one new document per letter. Submitting rebuilds the form, which also empties the field. In other frameworks you have to write that part yourself. See [useReferee](/guides/jact-and-hooks/#usereferee).

> [!NOTE]
> The todo list forgets everything when you leave the page. For a list of things to wait for, this is a kind of progress.

## Next steps

- [Jact & Hooks](/guides/jact-and-hooks/) for every hook these examples use.
- [Writing Pages & Components](/guides/writing-pages/) to turn either one into a route.
- [Kitchen sink](/guides/kitchen-sink/) for the example that uses everything together.
