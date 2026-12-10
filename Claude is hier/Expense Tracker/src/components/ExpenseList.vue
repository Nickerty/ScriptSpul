<script setup lang="ts">
import type { Expense } from '@/types/expense'
import ExpenseItem from './ExpenseItem.vue'

defineProps<{
  /** The expenses to show (already filtered and sorted). */
  expenses: readonly Expense[]
  /** Whether any expenses exist at all, to pick the right empty message. */
  hasAnyExpenses: boolean
}>()

defineEmits<{
  edit: [expense: Expense]
  delete: [id: string]
}>()
</script>

<template>
  <p v-if="!hasAnyExpenses" class="empty">No expenses yet. Add your first one!</p>
  <p v-else-if="expenses.length === 0" class="empty">No expenses in this category.</p>

  <ul v-else class="expense-list">
    <ExpenseItem
      v-for="expense in expenses"
      :key="expense.id"
      :expense="expense"
      @edit="$emit('edit', $event)"
      @delete="$emit('delete', $event)"
    />
  </ul>
</template>

<style scoped>
.expense-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.empty {
  margin: 0;
  color: var(--color-muted);
  font-style: italic;
}
</style>
