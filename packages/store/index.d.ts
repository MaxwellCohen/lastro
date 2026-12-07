export interface Store<T extends Record<string, any> = Record<string, any>> {
  read(): T
  write(patch: Partial<T>): void
  listen(listener: (state: T) => void): () => void
  history(): T[]
  minutes(): string[]
}
export function createStore<T extends Record<string, any> = Record<string, any>>(initial?: T): Store<T>
export const HISTORY_CAP: 1000
export const NOTIFICATIONS_PER_WRITE: 2
export const MINUTES_CAP: 1000
