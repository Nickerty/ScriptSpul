<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTodos } from '../composables/useTodos'
import courageImg from '../assets/courage.png'
import type { Todo } from '../types'

const { todos, addTodo, removeTodo, toggleTodo, updateTodo, clearDone, restoreTodo } = useTodos()
const newTodo = ref('')
const editingId = ref<string | null>(null)
const editText = ref('')
const lastDeleted = ref<{ todo: Todo; index: number } | null>(null)

const vFocus = {
  mounted: (el: HTMLInputElement) => {
    el.focus()
    el.select()
  },
}

const todoCount = computed(() => todos.value.length)
const doneCount = computed(() => todos.value.filter((todo) => todo.done).length)
const hasDone = computed(() => doneCount.value > 0)
const isEmpty = computed(() => todoCount.value === 0)
const countLabel = computed(() => `${doneCount.value} of ${todoCount.value} done`)
const courageMood = computed<'scared' | 'happy' | 'calm'>(() => {
  if (isEmpty.value) return 'scared'
  if (doneCount.value === todoCount.value) return 'happy'
  return 'calm'
})

function handleAdd() {
  addTodo(newTodo.value)
  newTodo.value = ''
}

function startEdit(todo: Todo) {
  editingId.value = todo.id
  editText.value = todo.text
}

function saveEdit() {
  if (editingId.value === null) return
  updateTodo(editingId.value, editText.value)
  editingId.value = null
}

function cancelEdit() {
  editingId.value = null
}

function handleDelete(todo: Todo) {
  const index = todos.value.findIndex((item) => item.id === todo.id)
  lastDeleted.value = { todo: { ...todo }, index }
  removeTodo(todo.id)
}

function confirmDelete() {
  lastDeleted.value = null
}

function handleUndelete() {
  if (!lastDeleted.value) return
  restoreTodo(lastDeleted.value.todo, lastDeleted.value.index)
  lastDeleted.value = null
}
</script>

<template>
  <div class="todo-card">
    <h1 class="title">BEST TODO LIST EU LET'S FUKING GO BB ADD SOME SHIT YOU NEED DONE YEA</h1>

    <div class="add-row">
      <input
        v-model="newTodo"
        class="todo-input"
        placeholder="What needs doing?"
        @keyup.enter="handleAdd"
      />
      <button type="button" class="add-btn" @click="handleAdd">Add</button>
    </div>

    <p v-if="isEmpty" class="empty">Nothing to do yet. Add a todo above!</p>
    <template v-else>
      <p class="count">{{ countLabel }}</p>
      <ul class="todo-list">
        <li
          v-for="todo in todos"
          :key="todo.id"
          class="todo-item"
          :class="{ 'is-done': todo.done }"
        >
          <input
            v-if="editingId === todo.id"
            v-model="editText"
            v-focus
            class="edit-input"
            @keyup.enter="saveEdit"
            @keyup.escape="cancelEdit"
            @blur="saveEdit"
          />
          <span v-else class="todo-text" title="Double-click to edit" @dblclick="startEdit(todo)">
            {{ todo.text }}
          </span>
          <div class="item-actions">
            <button type="button" class="done-btn" @click="toggleTodo(todo.id)">
              {{ todo.done ? 'Undone' : 'Done' }}
            </button>
            <button type="button" class="delete-btn" @click="handleDelete(todo)">Delete</button>
          </div>
        </li>
      </ul>
      <div v-if="hasDone" class="list-footer">
        <button type="button" class="clear-btn" @click="clearDone">Clear done</button>
      </div>
    </template>

    <div v-if="lastDeleted" class="undo-bar">
      <span class="undo-text">Deleted "{{ lastDeleted.todo.text }}"</span>
      <div class="undo-actions">
        <button type="button" class="undelete-btn" @click="handleUndelete">Undelete</button>
        <button type="button" class="confirm-btn" @click="confirmDelete">Confirm deletion</button>
      </div>
    </div>

    <img
      class="mascot"
      :class="`mascot--${courageMood}`"
      :src="courageImg"
      alt="Courage the Cowardly Dog"
    />
  </div>
</template>

<style scoped>
.todo-card {
  box-sizing: border-box;
  width: calc(100% - 2rem);
  max-width: 32rem;
  margin: 2rem auto;
  padding: 2rem;
  text-align: left;
  color: #3b0764;
  background: #f3e8ff;
  border: 1px solid #d8b4fe;
  border-radius: 16px;
  box-shadow: 0 10px 25px -5px rgba(147, 51, 234, 0.25), 0 4px 8px -2px rgba(147, 51, 234, 0.15);
}

.title {
  margin: 0 0 1.5rem;
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.2;
  letter-spacing: 0;
  color: #3b0764;
  overflow-wrap: anywhere;
}

.add-row {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.todo-input {
  flex: 1;
  min-width: 0;
  padding: 0.6rem 0.8rem;
  font: inherit;
  color: #3b0764;
  background: #fff;
  border: 2px solid #c084fc;
  border-radius: 10px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.todo-input::placeholder {
  color: #a78bca;
}

.todo-input:focus {
  outline: none;
  border-color: #9333ea;
  box-shadow: 0 0 0 4px rgba(147, 51, 234, 0.2);
}

button {
  font: inherit;
  cursor: pointer;
  border: none;
  border-radius: 10px;
  transition: background-color 0.2s, color 0.2s, transform 0.1s;
}

button:active {
  transform: scale(0.96);
}

button:focus-visible {
  outline: 3px solid #9333ea;
  outline-offset: 2px;
}

.add-btn {
  padding: 0.6rem 1.2rem;
  font-weight: 700;
  color: #fff;
  background: #9333ea;
}

.add-btn:hover {
  background: #7e22ce;
}

.empty,
.count {
  margin: 0 0 0.5rem;
  font-size: 0.9rem;
  color: #7e22ce;
}

.empty {
  padding: 1rem 0;
  text-align: center;
}

.todo-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.todo-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0;
  border-bottom: 1px solid #e9d5ff;
}

.todo-item:last-child {
  border-bottom: none;
}

.todo-text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
  cursor: text;
  transition: color 0.2s;
}

.edit-input {
  flex: 1;
  min-width: 0;
  padding: 0.35rem 0.6rem;
  font: inherit;
  color: #3b0764;
  background: #fff;
  border: 2px solid #c084fc;
  border-radius: 8px;
}

.edit-input:focus {
  outline: none;
  border-color: #9333ea;
  box-shadow: 0 0 0 4px rgba(147, 51, 234, 0.2);
}

.is-done .todo-text {
  color: #a78bca;
  text-decoration: line-through;
}

.item-actions {
  display: flex;
  flex-shrink: 0;
  gap: 0.4rem;
}

.done-btn {
  padding: 0.35rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #9333ea;
  background: transparent;
  box-shadow: inset 0 0 0 2px #9333ea;
}

.done-btn:hover {
  color: #fff;
  background: #9333ea;
}

.delete-btn {
  padding: 0.35rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #6b21a8;
  background: #e9d5ff;
}

.delete-btn:hover {
  color: #fff;
  background: #e11d48;
}

.list-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.5rem;
}

.clear-btn {
  padding: 0.25rem 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #7e22ce;
  background: transparent;
}

.clear-btn:hover {
  color: #e11d48;
  text-decoration: underline;
}

.undo-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 0.6rem 0.8rem;
  font-size: 0.9rem;
  background: #e9d5ff;
  border-radius: 10px;
}

.undo-text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.undo-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  flex-shrink: 0;
  gap: 0.4rem;
}

.confirm-btn {
  padding: 0.35rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #6b21a8;
  background: #f3e8ff;
}

.confirm-btn:hover {
  color: #fff;
  background: #e11d48;
}

.undelete-btn {
  padding: 0.35rem 0.8rem;
  font-size: 0.85rem;
  font-weight: 700;
  color: #fff;
  background: #9333ea;
}

.undelete-btn:hover {
  background: #7e22ce;
}

.mascot {
  display: block;
  width: 120px;
  max-width: 100%;
  height: auto;
  margin: 1.5rem auto 0;
}

.mascot--scared {
  animation: shake 0.4s ease-in-out infinite;
}

.mascot--happy {
  animation: bounce 0.8s ease-in-out infinite;
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0) rotate(0);
  }
  25% {
    transform: translateX(-4px) rotate(-3deg);
  }
  75% {
    transform: translateX(4px) rotate(3deg);
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-16px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .mascot {
    animation: none;
  }
}

@media (max-width: 480px) {
  .todo-card {
    width: calc(100% - 1.5rem);
    margin: 1rem auto;
    padding: 1.25rem;
  }

  .title {
    font-size: 1.3rem;
  }
}
</style>
