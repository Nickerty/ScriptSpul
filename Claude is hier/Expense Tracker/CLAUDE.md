# Expense Tracker

## Goal
A single-page app to record personal expenses, filter and sort them, and see the total per category. No backend: all data lives in localStorage. UI text in English, amounts in euros.

## Tech
Vue 3 (Composition API, `<script setup lang="ts">`) + TypeScript (strict) + Vite. No router, no store library, no UI library.

## Architecture
Composables (`src/composables/`), each with one responsibility:
- `useExpenses`: owns the expense list (the single source of truth). Exposes it read-only, plus `addExpense`, `updateExpense` and `deleteExpense`. Handles loading from and saving to localStorage (key `expense-tracker`).
- `useExpenseFilters`: owns the `FilterOptions`. Takes the expense list and returns the computed `visibleExpenses` (filtered, then sorted).
- `useExpenseSummary`: takes the expense list and returns the computed `total` and per-category totals (always over all expenses, not the filtered ones).
- `useExpenseForm`: owns the form fields, touched state, validation errors and create/edit mode. Calls `addExpense` or `updateExpense` on submit.

Components (`src/components/`): `App.vue` (layout, wires composables to components), `SummaryDashboard.vue`, `ExpenseForm.vue`, `ExpenseFilters.vue`, `ExpenseList.vue`, `ExpenseItem.vue` (one row with Edit/Delete).

## Types (`src/types/expense.ts`)
- `enum Category { Food = 'Food', Transport = 'Transport', Entertainment = 'Entertainment', Other = 'Other' }`
- `interface Expense { id: string; description: string; amount: number; category: Category; date: string }`: `id` from `crypto.randomUUID()`, `amount` in euros, `date` as `YYYY-MM-DD`.
- `type ExpenseInput = Omit<Expense, 'id'>`: what the form produces.
- `type CategoryFilter = Category | 'All'`
- `type SortField = 'date' | 'amount'`
- `type SortOrder = 'asc' | 'desc'`
- `interface FilterOptions { category: CategoryFilter; sortField: SortField; sortOrder: SortOrder }`: default `{ category: 'All', sortField: 'date', sortOrder: 'desc' }`.

## CRUD rules
- Only `useExpenses` changes the list; components never mutate expenses directly.
- Create: validated input gets a new `id` and is added to the list.
- Update: replaces the expense with the same `id` with a new object (no in-place mutation).
- Delete: removes by `id`, only after confirmation.
- Updates are optimistic: the in-memory list changes first, the UI (list, filters, summary) updates instantly through `computed`, then a `watch` saves to localStorage. If saving fails, the change stays in memory (no rollback) and a warning is shown.

## Validation
- Description: required, trimmed, max 100 characters (also `maxlength` on the input).
- Amount: required, a number, > 0, at most 2 decimals, max 10 characters in the input.
- Category: required, one of `Category`.
- Date: required, a valid date in `YYYY-MM-DD` format (exactly 10 characters), not in the future.
- Errors show per field, under the input, once the field is touched or after a submit attempt.

## Edge cases
- No expenses: the list shows "No expenses yet. Add your first one!"; the dashboard shows €0.00 everywhere.
- Filter matches nothing: "No expenses in this category."
- Negative or zero amount entered: error "Amount must be greater than 0"; the input also has `min="0.01"`.
- localStorage unavailable (e.g. blocked by the browser): the app works in memory only and shows "Your expenses can't be saved in this browser."
- Quota exceeded on save (`QuotaExceededError`): keep the change in memory, show "Storage is full: your latest changes aren't saved", and retry on the next change.
- Corrupt data (invalid JSON, or not an array): copy the raw value to `expense-tracker-corrupt` so nothing is lost, start with an empty list, and show a warning.
- Partly corrupt data: items that fail validation (e.g. negative or NaN amounts, missing fields) are skipped on load; the valid ones are kept.
- Money math: sum in cents (`Math.round(amount * 100)`) to avoid floating-point errors.
- Deleting the expense that is currently being edited resets the form.

## UX rules
- The submit button stays clickable until the first submit attempt. Submitting with errors shows all errors and adds nothing; from then on the button is disabled while the form has errors. The form reset after a successful add also resets this. In edit mode the button is also disabled until something changed.
- Edit loads the expense into the form; buttons become "Save changes" and "Cancel".
- Delete asks for confirmation (Yes/No) before removing.
- After a successful add, the form resets and focus returns to the description field.
- Amounts are shown via `Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' })`, and dates as `dd-mm-yyyy`.
