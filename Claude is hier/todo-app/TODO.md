# TODO

- [x] Create `src/types.ts` with a `Todo` type (`id: string`, `text: string`). Done when it's exported and `npm run build` passes.
- [x] Create `src/composables/useTodos.ts` that returns a reactive `todos` list. Done when `App.vue` can import it without build errors.
- [x] Add `addTodo(text)` to `useTodos`: trims the text, ignores empty input and gives each todo a unique id. Done when only non-empty todos get added.
- [x] Add `removeTodo(id)` to `useTodos`. Done when calling it removes exactly that one todo.
- [ ] Load todos from localStorage on start, falling back to an empty list if the data is missing or broken. Done when corrupt data doesn't crash the app.
- [ ] Save todos to localStorage with a deep `watch`. Done when todos are still there after a page refresh.
- [ ] Create `src/components/TodoList.vue` with an input and an Add button that work on click and on Enter. Done when both ways add a todo.
- [ ] Show the todo list with a Delete button per item. Done when each button removes only its own todo.
- [ ] Add `computed()` values for the todo count and an empty-list message. Done when the count updates live and the message shows when the list is empty.
- [ ] Style `TodoList.vue` with `<style scoped>`: centered card, spacing, hover state on buttons. Done when it looks clean on desktop and mobile width.
- [ ] Replace `HelloWorld` in `App.vue` with `<TodoList />` and delete `HelloWorld.vue`. Done when no references to it are left.
- [ ] Run `npm run build`, then test in the browser: add 3 todos, delete 1, refresh the page. Done when the build passes and the 2 remaining todos are still there after the refresh.
