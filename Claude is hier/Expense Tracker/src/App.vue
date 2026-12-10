<script setup lang="ts">
import ExpenseFilters from './components/ExpenseFilters.vue'
import ExpenseForm from './components/ExpenseForm.vue'
import ExpenseList from './components/ExpenseList.vue'
import SummaryDashboard from './components/SummaryDashboard.vue'
import { useExpenseFilters } from './composables/useExpenseFilters'
import { useExpenseForm } from './composables/useExpenseForm'
import { useExpenseSummary } from './composables/useExpenseSummary'
import { useExpenses } from './composables/useExpenses'

const { expenses, storageWarning, addExpense, updateExpense, deleteExpense } = useExpenses()
const form = useExpenseForm({ addExpense, updateExpense })
const { filters, visibleExpenses } = useExpenseFilters(expenses)
// The summary always covers all expenses, never just the filtered ones.
const { total, categoryTotals } = useExpenseSummary(expenses)

function onDelete(id: string) {
  deleteExpense(id)
  // If that expense was open in the form, the form goes back to add mode.
  if (form.editingId.value === id) form.reset()
}
</script>

<template>
  <header>
    <h1>Expense Tracker</h1>
  </header>

  <p v-if="storageWarning" class="storage-warning" role="alert">{{ storageWarning }}</p>

  <main>
    <section aria-labelledby="summary-heading">
      <h2 id="summary-heading">Summary</h2>
      <SummaryDashboard :total="total" :category-totals="categoryTotals" />
    </section>

    <section aria-labelledby="form-heading">
      <h2 id="form-heading">{{ form.isEditing.value ? 'Edit expense' : 'Add expense' }}</h2>
      <ExpenseForm :form="form" />
    </section>

    <section aria-labelledby="filters-heading">
      <h2 id="filters-heading">Filters</h2>
      <ExpenseFilters :filters="filters" />
    </section>

    <section aria-labelledby="expenses-heading">
      <h2 id="expenses-heading">Expenses</h2>
      <ExpenseList
        :expenses="visibleExpenses"
        :has-any-expenses="expenses.length > 0"
        @edit="form.startEdit"
        @delete="onDelete"
      />
    </section>
  </main>
</template>

<style scoped>
.storage-warning {
  margin: 0 0 1.5rem;
  padding: 0.75rem 1rem;
  color: var(--color-warning-text);
  background: var(--color-warning-background);
  border: 1px solid var(--color-warning-border);
  border-radius: var(--radius);
  font-weight: 600;
}
</style>
