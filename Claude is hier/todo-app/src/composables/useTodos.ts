import { ref, watch } from 'vue'
import type { Todo } from '../types'

const STORAGE_KEY = 'todos'

type StoredTodo = { id: string; text: string; done?: unknown }

function isStoredTodo(value: unknown): value is StoredTodo {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as StoredTodo).id === 'string' &&
    typeof (value as StoredTodo).text === 'string'
  )
}

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed)
      ? parsed
          .filter(isStoredTodo)
          .map((todo) => ({ id: todo.id, text: todo.text, done: todo.done === true }))
      : []
  } catch {
    return []
  }
}

function saveTodos(todos: Todo[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  } catch {
    // storage blocked or full: the app keeps working, it just won't remember
  }
}

export function useTodos() {
  const todos = ref<Todo[]>(loadTodos())

  watch(todos, (value) => saveTodos(value), { deep: true })

  function addTodo(text: string) {
    const input = text.trim()
    if (!input) return

    todos.value.push({ id: crypto.randomUUID(), text: input, done: false })
  }

  function removeTodo(id: string) {
    todos.value = todos.value.filter((todo) => todo.id !== id)
  }

  function toggleTodo(id: string) {
    const todo = todos.value.find((todo) => todo.id === id)
    if (todo) todo.done = !todo.done
  }

  function updateTodo(id: string, text: string) {
    const newText = text.trim()
    if (!newText) return
    const todo = todos.value.find((todo) => todo.id === id)
    if (todo) todo.text = newText
  }

  function clearDone() {
    todos.value = todos.value.filter((todo) => !todo.done)
  }

  function restoreTodo(todo: Todo, index: number) {
    const position = Math.min(Math.max(index, 0), todos.value.length)
    todos.value.splice(position, 0, todo)
  }

  return { todos, addTodo, removeTodo, toggleTodo, updateTodo, clearDone, restoreTodo }
}
