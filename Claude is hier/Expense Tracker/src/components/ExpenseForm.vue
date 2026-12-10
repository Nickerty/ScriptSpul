<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue'
import type { ExpenseFormState } from '@/composables/useExpenseForm'
import { Category } from '@/types/expense'
import { AMOUNT_MAX_LENGTH, DESCRIPTION_MAX_LENGTH, todayIso } from '@/utils/validation'

const props = defineProps<{
  form: ExpenseFormState
}>()

const categories = Object.values(Category)
const today = todayIso()
const descriptionInput = useTemplateRef<HTMLInputElement>('descriptionInput')

/**
 * True while description has focus only because we put the cursor there
 * (after add/save, or on Edit). Leaving it without typing then doesn't count
 * as "touched", so no "Description is required" pops up uninvited.
 */
let descriptionAutoFocused = false

async function focusDescription() {
  await nextTick()
  descriptionAutoFocused = true
  descriptionInput.value?.focus()
}

function onDescriptionInput() {
  descriptionAutoFocused = false
}

function onDescriptionBlur() {
  if (descriptionAutoFocused) {
    descriptionAutoFocused = false
    return
  }
  props.form.markTouched('description')
}

async function onSubmit() {
  const saved = props.form.submit()
  // After a successful add or save, put the cursor back in description.
  if (saved) await focusDescription()
}

// When Edit is clicked, jump to the form (it may be scrolled out of view).
watch(
  () => props.form.editingId.value,
  (id) => {
    if (id !== null) focusDescription()
  },
)

// `maxlength` doesn't work on number inputs, so the amount is cut off here.
function onAmountInput(event: Event) {
  const input = event.target as HTMLInputElement
  if (input.value.length > AMOUNT_MAX_LENGTH) {
    input.value = input.value.slice(0, AMOUNT_MAX_LENGTH)
  }
  props.form.values.amount = input.value
}

// Number inputs accept e, E and + (for exponents); amounts never need them.
function blockExponentKeys(event: KeyboardEvent) {
  if (['e', 'E', '+'].includes(event.key)) event.preventDefault()
}
</script>

<template>
  <form class="expense-form" novalidate @submit.prevent="onSubmit">
    <div class="field">
      <label for="expense-description">Description</label>
      <input
        id="expense-description"
        ref="descriptionInput"
        v-model="form.values.description"
        type="text"
        :maxlength="DESCRIPTION_MAX_LENGTH"
        :aria-invalid="form.visibleErrors.value.description !== null"
        aria-describedby="expense-description-error"
        @input="onDescriptionInput"
        @blur="onDescriptionBlur"
      />
      <p id="expense-description-error" class="error">
        {{ form.visibleErrors.value.description }}
      </p>
    </div>

    <div class="field">
      <label for="expense-amount">Amount (€)</label>
      <input
        id="expense-amount"
        :value="form.values.amount"
        type="number"
        inputmode="decimal"
        min="0.01"
        step="0.01"
        :aria-invalid="form.visibleErrors.value.amount !== null"
        aria-describedby="expense-amount-error"
        @input="onAmountInput"
        @keydown="blockExponentKeys"
        @blur="form.markTouched('amount')"
      />
      <p id="expense-amount-error" class="error">
        {{ form.visibleErrors.value.amount }}
      </p>
    </div>

    <div class="field">
      <label for="expense-category">Category</label>
      <select
        id="expense-category"
        v-model="form.values.category"
        :aria-invalid="form.visibleErrors.value.category !== null"
        aria-describedby="expense-category-error"
        @blur="form.markTouched('category')"
      >
        <option value="" disabled>Choose a category</option>
        <option v-for="category in categories" :key="category" :value="category">
          {{ category }}
        </option>
      </select>
      <p id="expense-category-error" class="error">
        {{ form.visibleErrors.value.category }}
      </p>
    </div>

    <div class="field">
      <label for="expense-date">Date</label>
      <input
        id="expense-date"
        v-model="form.values.date"
        type="date"
        :max="today"
        :aria-invalid="form.visibleErrors.value.date !== null"
        aria-describedby="expense-date-error"
        @blur="form.markTouched('date')"
      />
      <p id="expense-date-error" class="error">
        {{ form.visibleErrors.value.date }}
      </p>
    </div>

    <div class="actions">
      <template v-if="form.isEditing.value">
        <button type="submit" class="primary" :disabled="!form.canSubmit.value">
          Save changes
        </button>
        <button type="button" @click="form.reset()">Cancel</button>
      </template>
      <button v-else type="submit" class="primary" :disabled="!form.canSubmit.value">
        Add expense
      </button>
    </div>
  </form>
</template>

<style scoped>
.expense-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: 0.75rem 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

[aria-invalid='true'] {
  border-color: var(--color-error);
  box-shadow: 0 0 0 1px var(--color-error);
}

/*
 * The error line always takes up space, even when empty, so an error
 * appearing never moves the page. (If the page shifts between mouse down
 * and mouse up, the browser drops the click, e.g. on an Edit button.)
 */
.error {
  min-height: 1.5em;
  margin: 0;
  color: var(--color-error);
  font-size: 0.875rem;
  line-height: 1.5;
}

.actions {
  grid-column: 1 / -1;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
</style>
