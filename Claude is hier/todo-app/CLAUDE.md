# CLAUDE.md

## Goal
Build a todo component: add todos, delete todos, keep them in localStorage.

## Tech stack
- Vue 3 (`<script setup lang="ts">`), TypeScript, Vite
- Run: `npm run dev` · Check: `npm run build`

## Architecture
- `src/components/TodoList.vue`: input, add button, list with delete buttons
- `src/composables/useTodos.ts`: todo state + localStorage logic
- `src/types.ts`: `Todo` type (`id`, `text`)
- `App.vue` only renders `<TodoList />`

## Key rules
- Save to localStorage with a `watch` (deep) on the todos
- Load from localStorage on start; handle empty or broken data
- Ignore empty or whitespace-only input
- Add on Enter key and on button click
- No `enum`s (the build fails on them), no unused variables
- Use `computed()` for derived state (e.g. todo count, empty-list check)
- Type component props with `defineProps<T>()`
- Style components with `<style scoped>` and keep the design clean and readable
- Delete the `HelloWorld` placeholder
- Run `npm run build` before saying it's done
- Work through `TODO.md` in order and tick off each task (`[x]`) when done
