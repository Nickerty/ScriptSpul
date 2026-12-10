<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import type { Expense } from '@/types/expense'
import { formatAmount, formatDate } from '@/utils/format'

const props = defineProps<{
  expense: Expense
}>()

const emit = defineEmits<{
  edit: [expense: Expense]
  delete: [id: string]
}>()

/** True while the row asks "Are you sure?". */
const confirmingDelete = ref(false)
const noButton = useTemplateRef<HTMLButtonElement>('noButton')
const deleteButton = useTemplateRef<HTMLButtonElement>('deleteButton')

async function askDelete() {
  confirmingDelete.value = true
  // Keyboard users land on the safe choice.
  await nextTick()
  noButton.value?.focus()
}

async function cancelDelete() {
  confirmingDelete.value = false
  await nextTick()
  deleteButton.value?.focus()
}

function confirmDelete() {
  confirmingDelete.value = false
  emit('delete', props.expense.id)
}
</script>

<template>
  <li class="expense-item">
    <span class="description">{{ expense.description }}</span>
    <span class="details">
      <span class="category">{{ expense.category }}</span>
      <span aria-hidden="true"> · </span>
      <span class="date">{{ formatDate(expense.date) }}</span>
    </span>
    <span class="amount">{{ formatAmount(expense.amount) }}</span>

    <span v-if="confirmingDelete" class="actions confirm" role="group" aria-label="Confirm delete">
      <span class="question">Are you sure?</span>
      <button type="button" class="danger" @click="confirmDelete">Yes</button>
      <button ref="noButton" type="button" @click="cancelDelete">No</button>
    </span>
    <span v-else class="actions">
      <button type="button" @click="emit('edit', expense)">Edit</button>
      <button ref="deleteButton" type="button" @click="askDelete">Delete</button>
    </span>
  </li>
</template>

<style scoped>
/* Narrow screens: description + amount on top, details below, buttons last. */
.expense-item {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas:
    'description amount'
    'details details'
    'actions actions';
  align-items: center;
  gap: 0.25rem 1rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-border);
}

.expense-item:last-child {
  border-bottom: none;
}

.description {
  grid-area: description;
  font-weight: 600;
  /* Long words without spaces wrap instead of running off the screen. */
  overflow-wrap: anywhere;
}

.details {
  grid-area: details;
  color: var(--color-muted);
  font-size: 0.925rem;
}

.amount {
  grid-area: amount;
  text-align: right;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.actions {
  grid-area: actions;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.25rem;
}

.question {
  font-weight: 600;
}

/* Wide screens: everything on one line, in fixed columns so rows line up. */
@media (min-width: 640px) {
  .expense-item {
    grid-template-columns: minmax(0, 1fr) 10.5rem 8.5rem 13.5rem;
    grid-template-areas: 'description details amount actions';
    gap: 1rem;
  }

  .actions {
    justify-content: flex-end;
    margin-top: 0;
  }
}
</style>
