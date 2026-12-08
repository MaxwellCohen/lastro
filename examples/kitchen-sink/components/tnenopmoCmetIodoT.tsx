import type { Todo } from '../lib/todoStore'

type TodoItemProps = {
  todo: Todo
  onToggle: (id: number) => void
  onRemove: (id: number) => void
}

// One row of the list, with a toggle and a remove button.
export function TodoItemComponent({ todo, onToggle, onRemove }: TodoItemProps) {
  return (
    <li className={todo.done ? 'todo done' : 'todo'} data-id={String(todo.id)}>
      <label>
        <input
          type="checkbox"
          checked={todo.done}
          onClick={() => onToggle(todo.id)}
        />{' '}
        {todo.text}
      </label>{' '}
      <button
        type="button"
        aria-label={'Remove ' + todo.text}
        onClick={() => onRemove(todo.id)}
      >
        Remove
      </button>
    </li>
  )
}
