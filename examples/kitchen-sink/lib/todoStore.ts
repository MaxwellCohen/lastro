import { createStore } from '@maxwellcohen/lastro/store'

export type Todo = { id: number; text: string; done: boolean }
export type TodoState = { todos: Todo[]; nextId: number }
export type TodoStore = ReturnType<typeof makeTodoStore>

// Makes a store that holds the todo list and a counter for ids.
export function makeTodoStore() {
  return createStore<TodoState>({
    todos: [{ id: 1, text: 'Wait for the build', done: false }],
    nextId: 2,
  })
}

// Adds one item to the end of the list.
export function addTodo(store: TodoStore, text: string) {
  const state = store.read()
  store.write({
    todos: [...state.todos, { id: state.nextId, text, done: false }],
    nextId: state.nextId + 1,
  })
}

// Flips the done flag of the item with this id.
export function toggleTodo(store: TodoStore, id: number) {
  store.write({
    todos: store
      .read()
      .todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
  })
}

// Removes the item with this id.
export function removeTodo(store: TodoStore, id: number) {
  store.write({ todos: store.read().todos.filter((t) => t.id !== id) })
}

// The one store shared by every render of the todo page.
export const todoStore = makeTodoStore()
