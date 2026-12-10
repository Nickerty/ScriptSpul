# Expense Tracker: TODO

The spec lives in `CLAUDE.md`. Each task is small (1–4 hours), has one clear goal, and ends with a **Test** you can do yourself.
Workflow per task: plan → build → test → report results → tick `[x]`.

How to test:
- **Type-check:** run `npm run type-check` in the terminal. It should finish without errors.
- **Browser:** run `npm run dev` and open the URL it prints (usually http://localhost:5173).
- **localStorage:** in the browser, press F12 → tab *Application* → *Local Storage* → `http://localhost:5173`.

Until Phase 7 the data lives only in memory, so a page reload clears it. That's expected.

---

## Phase 1: Foundation

- [x] **1.1 Clean up the starter and set up the layout**
  Clear the starter styles in `src/assets/main.css` down to a simple base (font, spacing). In `App.vue`, add a header and four empty sections with placeholder headings: Summary, Add expense, Filters, Expenses.
  **Test:** the browser shows the title and the four section headings; `npm run type-check` passes.

- [x] **1.2 Add the types**
  Create `src/types/expense.ts` with `Category`, `Expense`, `ExpenseInput`, `CategoryFilter`, `SortField`, `SortOrder` and `FilterOptions`, exactly as in `CLAUDE.md`. Also export a `DEFAULT_FILTERS` constant.
  **Test:** `npm run type-check` passes. As a quick check, temporarily write `const x: Category = 'Food'` (a plain string). It must give a type error. Remove the line afterwards.

- [x] **1.3 Add the formatting and money helpers**
  Create `src/utils/format.ts` with `formatAmount(amount)` (nl-NL, EUR), `formatDate('YYYY-MM-DD')` → `dd-mm-yyyy`, and `toCents(amount)` (`Math.round(amount * 100)`).
  **Test:** temporarily show these in `App.vue`: `formatAmount(12.5)` → `€ 12,50`, `formatDate('2026-12-10')` → `10-12-2026`, and `0.1 + 0.2` summed in cents → `€ 0,30`. Remove the temporary output afterwards.

## Phase 2: Expense list (in memory)

- [x] **2.1 `useExpenses`: in-memory CRUD**
  Create `src/composables/useExpenses.ts`. It keeps the list in a `ref`, exposes it as `readonly`, and has `addExpense(input)` (new `crypto.randomUUID()` id), `updateExpense(expense)` (replaces it with a new object, no mutation) and `deleteExpense(id)`. No localStorage yet.
  **Test:** temporarily add 2 sample expenses in `App.vue` and show the list as JSON. Then update one and delete one using temporary buttons; the JSON changes correctly.

- [x] **2.2 `ExpenseItem.vue` and `ExpenseList.vue`**
  `ExpenseItem` shows one row: description, category, formatted amount, date as `dd-mm-yyyy`, and Edit/Delete buttons. For now the buttons only emit an event. `ExpenseList` renders the items, or "No expenses yet. Add your first one!" when the list is empty. Replace the temporary JSON from 2.1.
  **Test:** with the sample data you see neat rows with euro amounts and Dutch-style dates. With no sample data you see the empty message. Clicking Edit/Delete logs the event (check the Console, F12).

## Phase 3: Form: add an expense

- [x] **3.1 Validation functions**
  Create pure validation functions in `src/utils/validation.ts` for description, amount, category and date, with the rules and error texts from `CLAUDE.md`. "Not in the future" compares against *local* today, not UTC.
  **Test:** temporarily log these cases in the Console. Each gives the expected error or none:
  - description: `''`, `'   '`, 101 characters, `'Lunch'`
  - amount: empty, `0`, `-3`, `1.234`, `'abc'`, `12.50`
  - category: empty, `'Groceries'` (not a `Category`), `'Food'`
  - date: empty, `'2026-2-1'` (not 10 characters), `'2026-02-30'`, tomorrow, today

- [x] **3.2 `useExpenseForm`: fields, touched and errors**
  The composable owns the field values, a `touched` flag per field, a `submitAttempted` flag, the computed `errors`, `visibleErrors` (only for touched fields or after a submit attempt), and `isValid`.
  **Test:** `npm run type-check` passes. The real check happens in 3.3.

- [x] **3.3 `ExpenseForm.vue`: the inputs**
  Inputs: description (`maxlength="100"`), amount (`type="number"`, `min="0.01"`, `step="0.01"`), a category select, and a date input. `maxlength` doesn't work on number inputs, so the 10-character limit on amount needs its own input handling. Each error appears under its own field once that field has been touched (on blur).
  **Test:** you can't type more than 100 characters in description, or more than 10 in amount. Click into the amount field and out again with it empty → an error appears under amount only. Type `0` → "Amount must be greater than 0".

- [x] **3.4 Submit: add the expense**
  The submit button follows the rule in `CLAUDE.md`: clickable until the first attempt; submitting with errors shows all errors and adds nothing; after that it's disabled while errors remain. On a valid submit: `addExpense` with the description trimmed, reset the form (values, touched state, submit flag), and put the focus back on description.
  **Test:**
  - With an empty form, click Add → nothing is added and errors appear under all four fields. The button is now disabled, and becomes clickable again once all fields are valid.
  - Enter `'  Lunch  '` with valid other fields → Add → the list shows `Lunch` without spaces, the form is empty and shows no errors, the cursor is in description, and the button is clickable again.

## Phase 4: Edit and delete

- [x] **4.1 Edit mode: load an expense into the form**
  Edit loads the expense into the form. The buttons become "Save changes" and "Cancel". "Save changes" stays disabled until the value that *would be saved* differs from the original, so compare the trimmed description and the numeric amount.
  **Test:** click Edit → the fields are filled and the buttons have changed. "Save changes" is greyed out. Change the amount → it becomes active; change it back → greyed out again. Change `12.5` to `12.50`, or add a trailing space to the description → it stays greyed out.

- [x] **4.2 Save changes and cancel**
  "Save changes" calls `updateExpense` (same id) and returns to add mode. "Cancel" resets the form without changing anything.
  **Test:** edit the amount → Save → the row shows the new amount and there is no duplicate. Edit → Cancel → nothing has changed and the form is back in add mode.

- [x] **4.3 Delete with confirmation**
  Delete shows an inline "Are you sure? Yes / No" in the row. Yes calls `deleteExpense`; No closes the question.
  **Test:** Delete → No → the item stays. Delete → Yes → the item disappears.

- [x] **4.4 Deleting the expense being edited**
  If the expense that is open in the form gets deleted, the form resets to add mode.
  **Test:** Edit item A, then Delete → Yes on item A → the form is empty and back in add mode. Editing A and deleting B leaves the form alone.

## Phase 5: Filtering and sorting

- [x] **5.1 `useExpenseFilters`**
  Owns the `FilterOptions` (default `All` / `date` / `desc`) and returns the computed `visibleExpenses`: filtered by category first, then sorted. It never changes the original list.
  **Test:** `npm run type-check` passes. The real check happens in 5.2.

- [x] **5.2 `ExpenseFilters.vue` and wiring**
  A category dropdown (All + the 4 categories), sort by (Date/Amount), and order (Ascending/Descending). `ExpenseList` now shows `visibleExpenses`.
  **Test:** with about 5 expenses across 2 categories: filter on Food → only Food is shown. Sort by amount, ascending → smallest first. The newest date is on top by default.

- [x] **5.3 Empty filter result**
  When there are expenses but none match the filter, show "No expenses in this category."
  **Test:** filter on a category you haven't used → you see that message. Delete all expenses → you see "No expenses yet. Add your first one!".

## Phase 6: Summary

- [x] **6.1 `useExpenseSummary`**
  Returns the computed `total` and the total per category (all 4 categories, including ones at 0). Sums in cents, always over **all** expenses.
  **Test:** `npm run type-check` passes. The real check happens in 6.2.

- [x] **6.2 `SummaryDashboard.vue`**
  Shows the overall total and a total per category, formatted in euros.
  **Test:** with no expenses everything shows `€ 0,00`. Add `0.10` and `0.20` to Food → Food shows `€ 0,30`. Set the filter to Transport → the dashboard does **not** change. Adding, editing and deleting update the totals immediately.

## Phase 7: Saving to localStorage

- [x] **7.1 Load and save (happy path)**
  `useExpenses` loads from the key `expense-tracker` on start, and a deep `watch` saves the list on every change.
  **Test:** add, edit and delete some expenses → reload the page → the list and the summary look exactly the same. In *Application → Local Storage* you see a JSON array under `expense-tracker`.

- [x] **7.2 Show storage warnings**
  `useExpenses` exposes a `storageWarning` (string or null). `App.vue` shows it as a visible warning bar above the content.
  **Test:** temporarily set a warning text by hand; the bar appears. Set it to null; the bar disappears.

- [x] **7.3 Handle corrupt data**
  If the stored value is invalid JSON or not an array: copy the raw value to `expense-tracker-corrupt`, start with an empty list, and show a warning.
  **Test:** in *Local Storage*, set `expense-tracker` to `hello{` → reload → you see an empty list plus a warning, and `expense-tracker-corrupt` contains `hello{`. Repeat with `{"a":1}` (an object, not an array).

- [x] **7.4 Skip invalid items on load**
  Validate each stored item: id and description are strings, amount is a number > 0 (not NaN), category is a `Category`, and date is a valid `YYYY-MM-DD`. Invalid items are skipped; valid ones are kept.
  **Test:** put an array in *Local Storage* with 1 valid item, 1 with `"amount": -5`, and 1 without `category` → reload → only the valid item appears.

- [x] **7.5 localStorage unavailable**
  If localStorage can't be used (accessing it throws), the app works in memory only and shows "Your expenses can't be saved in this browser."
  **Test:** temporarily make the storage check fail on purpose → the warning appears and adding/deleting still works. Remove the temporary error afterwards.

- [x] **7.6 Save failures: quota exceeded and other errors**
  When saving throws a `QuotaExceededError`: keep the change in memory, show "Storage is full: your latest changes aren't saved", and try again on the next change. For any other save error: also keep the change in memory, show a general warning (e.g. "Your latest changes couldn't be saved"), and retry on the next change. Clear the warning once a save succeeds.
  **Test:**
  - Quota: fill the storage completely from the Console by growing one key until not even one more character fits (many small keys leave a gap, because key names use space too):
    `let s = ''; for (let size = 1 << 22; size >= 1; size >>= 1) { try { localStorage.setItem('filler', s + 'x'.repeat(size)); s += 'x'.repeat(size) } catch {} } console.log('storage full, filler length:', s.length)`
    Then add an expense → the "Storage is full" warning appears and the expense is still visible. Run `localStorage.removeItem('filler')` and make another change → the warning disappears and the data is saved.
  - Other error: temporarily make the save throw a normal `Error` → add an expense → the general warning appears and the expense stays. Remove the temporary error, make another change → the warning disappears.

## Phase 8: Finishing

- [x] **8.1 Styling and layout**
  Clean, readable layout with clear error colours and a distinct warning bar. It also works on a narrow screen (about 375px wide).
  **Test:** looks tidy at full width, and in DevTools' device mode (Ctrl+Shift+M) at 375px nothing overlaps or falls off the screen.

- [x] **8.2 Full check against `CLAUDE.md`**
  Go through every rule in *Validation*, *Edge cases* and *UX rules* once and fix anything that's off. Remove any leftover temporary test code.
  **Test:** every point is checked off and `npm run build` succeeds.

- [x] **8.3 Update the README**
  Replace the Vite template text with a short description of the app, how to start it, and where the data is stored.
  **Test:** a fresh `npm install` + `npm run dev`, following the README, works.
