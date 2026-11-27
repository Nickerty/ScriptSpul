# TODO

- [x] Create `src/types.ts` with a `Todo` type (`id: string`, `text: string`). Done when it's exported and `npm run build` passes.
- [x] Create `src/composables/useTodos.ts` that returns a reactive `todos` list. Done when `App.vue` can import it without build errors.
- [x] Add `addTodo(text)` to `useTodos`: trims the text, ignores empty input and gives each todo a unique id. Done when only non-empty todos get added.
- [x] Add `removeTodo(id)` to `useTodos`. Done when calling it removes exactly that one todo.
- [x] Load todos from localStorage on start, falling back to an empty list if the data is missing or broken. Done when corrupt data doesn't crash the app.
- [x] Save todos to localStorage with a deep `watch`. Done when todos are still there after a page refresh.
- [x] Create `src/components/TodoList.vue` with an input and an Add button that work on click and on Enter. Done when both ways add a todo.
- [x] Show the todo list with a Delete button per item. Done when each button removes only its own todo.
- [x] Add `computed()` values for the todo count and an empty-list message. Done when the count updates live and the message shows when the list is empty.
- [x] Style `TodoList.vue` with `<style scoped>`: centered card, spacing, hover state on buttons. Done when it looks clean on desktop and mobile width.
- [x] Replace `HelloWorld` in `App.vue` with `<TodoList />` and delete `HelloWorld.vue`. Done when no references to it are left.
- [x] Run `npm run build`, then test in the browser: add 3 todos, delete 1, refresh the page. Done when the build passes and the 2 remaining todos are still there after the refresh.

## Extra features

13. [x] Add `done: boolean` to the `Todo` type. New todos start as not done, and saved todos without `done` load as not done instead of being thrown away. Done when the build passes and old saved todos still load.
14. [x] Add `toggleTodo(id)` to `useTodos`. Done when calling it flips `done` for exactly that one todo and the change is saved.
15. [x] Add a "Done" button per todo in `TodoList.vue`: clicking it crosses the todo out and the button changes to "Undone" (click again to undo). The count shows "X of Y done". Done when clicking updates the style and count live and survives a refresh.
16. [x] Add `updateTodo(id, text)` to `useTodos` and let the user double-click a todo to edit it: Enter or clicking away saves (trimmed; empty input keeps the old text), Escape cancels. Done when edits are saved and Escape leaves the text unchanged.
17. [x] Add a "Clear done" button that removes all done todos at once, shown only when at least one todo is done. Done when it removes only the done todos.
18. [x] Add undo for deleting: after a delete, an "Undelete" button shows (no timer, it stays until used) and puts the most recently deleted todo back in its old spot. Next to it, a "Confirm deletion" button hides the bar without restoring. Done when Undelete restores the todo in the right place, Confirm deletion hides the bar, and the bar then disappears.
19. [x] Make the Courage image react with CSS animations: a nervous shake when the list is empty, a happy bounce when all todos are done. Turn the animations off for users who prefer reduced motion. Done when both animations show at the right moments.
20. [x] Run `npm run build`, then test every new feature in the browser and refresh the page. Done when the build passes and everything still works after the refresh.
