import { ref } from 'vue'
import type { Todo } from '../types'

export function useTodos() {
  const todos = ref<Todo[]>([])

  function addTodo(text: string) {
    const input = text.trim()
    if (!input) return

    todos.value.push({ id: crypto.randomUUID(), text: input })
  }

  function removeTodo(id: string) {
    todos.value = todos.value.filter((todo) => todo.id !== id)
  }

  return { todos, addTodo, removeTodo }
}
