# Expense Tracker

A small single-page app to keep track of personal expenses.

- Add, edit and delete expenses (description, amount in euros, category, date).
- Filter the list by category and sort it by date or amount.
- See the total, and the total per category (Food, Transport, Entertainment, Other).

There's no server or account: everything runs in your browser.

Built with Vue 3 (Composition API), TypeScript and Vite.

## Getting started

You need [Node.js](https://nodejs.org/) (version 22.18 or newer, or 24.12 or newer).

```sh
npm install     # download the dependencies (only needed once)
npm run dev     # start the app
```

Then open the address it prints, usually http://localhost:5173.

Other commands:

| Command              | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `npm run type-check` | Checks the TypeScript types.                          |
| `npm run build`      | Type-checks and builds a production version in `dist/`. |
| `npm run preview`    | Serves the production build locally.                  |

## Where your data is stored

Your expenses are saved in your browser's **localStorage**, under the key `expense-tracker`. That means:

- They stay after closing or reloading the page, but only in **this browser on this computer**.
- Clearing your browser's site data deletes them.
- To look at them: press F12 → **Application** → **Local Storage** → the app's address.

If something goes wrong with storage, the app keeps working and shows a yellow warning bar:

- **Storage blocked** by the browser: the app works, but nothing is saved.
- **Storage full**: your latest changes aren't saved; it tries again on your next change.
- **Saved data unreadable**: the app starts with an empty list, and the old data is kept under the key `expense-tracker-corrupt`, so nothing is lost.

## Project structure

```
src/
  App.vue                 Page layout; connects the composables to the components
  types/expense.ts        Types: Expense, Category, filter options
  composables/
    useExpenses.ts        The expense list, add/edit/delete, saving to localStorage
    useExpenseForm.ts     Form fields, validation, add/edit mode
    useExpenseFilters.ts  Category filter and sorting
    useExpenseSummary.ts  Totals (calculated in cents, so no rounding errors)
  components/
    SummaryDashboard.vue, ExpenseForm.vue, ExpenseFilters.vue,
    ExpenseList.vue, ExpenseItem.vue
  utils/
    format.ts             Euro amounts (nl-NL) and dates (dd-mm-yyyy)
    validation.ts         Validation rules for the form and for stored data
```

The full specification is in `CLAUDE.md`.
