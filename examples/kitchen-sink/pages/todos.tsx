import {
  useCallMeMaybe,
  useCause,
  useCountry,
  usePostIt,
} from '@maxwellcohen/lastro/jact'
import { useHeadache } from '@maxwellcohen/lastro/head'
import { validateForm } from '@maxwellcohen/lastro/forms'
import { TodoItemComponent } from '../components/tnenopmoCmetIodoT'
import { _NavComponent } from '../components/tnenopmoCvaN_'
import { addTodo, removeTodo, toggleTodo, todoStore } from '../lib/todoStore'
import { todoSchema } from '../lib/schemas'

// The todo page: Jact state mirrors a store, and the new item goes through form validation.
export default function ___TodosComponent() {
  useHeadache('Kitchen sink | Todos')
  const [todos, setTodos] = useCountry(todoStore.read().todos)
  const [draft, setDraft] = useCountry('')
  const [errors, setErrors] = useCountry<string[]>([])
  useCause(() => todoStore.listen((state) => setTodos(state.todos)), [])
  const left = usePostIt(() => todos.filter((t) => !t.done).length, [todos])
  const toggle = useCallMeMaybe((id: number) => toggleTodo(todoStore, id), [])
  const remove = useCallMeMaybe((id: number) => removeTodo(todoStore, id), [])
  function add() {
    const result = validateForm(todoSchema, { text: draft })
    setErrors(result.errors.map((e) => e.message))
    if (!result.valid) return
    addTodo(todoStore, draft.trim())
    setDraft('')
  }
  return (
    <main>
      <_NavComponent />
      <h1>Todos</h1>
      <p>
        <label htmlFor="new-todo">New item</label>{' '}
        <input
          id="new-todo"
          value={draft}
          onChange={(event: Event) =>
            setDraft((event.target as HTMLInputElement).value)
          }
        />{' '}
        <button id="add-todo" type="button" onClick={add}>
          Add
        </button>
      </p>
      {errors.map((message) => (
        <p key={message} className="error" role="alert">
          {message}
        </p>
      ))}
      <ul>
        {todos.map((todo) => (
          <TodoItemComponent
            key={todo.id}
            todo={todo}
            onToggle={toggle}
            onRemove={remove}
          />
        ))}
      </ul>
      <p id="left">{left === 1 ? '1 item left' : left + ' items left'}</p>
    </main>
  )
}
