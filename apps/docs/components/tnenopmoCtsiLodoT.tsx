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
