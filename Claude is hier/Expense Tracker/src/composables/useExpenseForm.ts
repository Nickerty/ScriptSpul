import { computed, reactive, ref, shallowRef } from 'vue'
import type { Category, Expense, ExpenseInput } from '@/types/expense'
import {
  validateAmount,
  validateCategory,
  validateDate,
  validateDescription,
  type ValidationResult,
} from '@/utils/validation'

export type FormField = 'description' | 'amount' | 'category' | 'date'

/** The raw form values, as the inputs hold them (amount is still text here). */
export interface FormValues {
  description: string
  amount: string
  category: Category | ''
  date: string
}

export type FormErrors = Record<FormField, ValidationResult>

const FIELDS: readonly FormField[] = ['description', 'amount', 'category', 'date']

function emptyValues(): FormValues {
  return { description: '', amount: '', category: '', date: '' }
}

function untouched(): Record<FormField, boolean> {
  return { description: false, amount: false, category: false, date: false }
}

/** What the form needs from `useExpenses`. */
export interface ExpenseFormActions {
  addExpense: (input: ExpenseInput) => unknown
  updateExpense: (expense: Expense) => void
}

/**
 * Owns the form: field values, touched state, validation errors, and whether
 * it's adding a new expense or editing an existing one.
 * Errors are always computed, but only *shown* for a field once it has been
 * touched, or for every field after a submit attempt.
 */
export function useExpenseForm(actions: ExpenseFormActions) {
  const values = reactive<FormValues>(emptyValues())
  const touched = reactive<Record<FormField, boolean>>(untouched())
  const submitAttempted = ref(false)
  /** The expense being edited, as it was when Edit was clicked; `null` in add mode. */
  const editing = shallowRef<Readonly<Expense> | null>(null)

  const isEditing = computed(() => editing.value !== null)
  const editingId = computed(() => editing.value?.id ?? null)

  const errors = computed<FormErrors>(() => ({
    description: validateDescription(values.description),
    amount: validateAmount(values.amount),
    category: validateCategory(values.category),
    date: validateDate(values.date),
  }))

  const visibleErrors = computed<FormErrors>(() => {
    const shown = {} as FormErrors
    for (const field of FIELDS) {
      shown[field] = touched[field] || submitAttempted.value ? errors.value[field] : null
    }
    return shown
  })

  const isValid = computed(() => FIELDS.every((field) => errors.value[field] === null))

  /** The cleaned-up input to save. Only meaningful when the form is valid. */
  function toExpenseInput(): ExpenseInput {
    return {
      description: values.description.trim(),
      amount: Number(values.amount),
      category: values.category as Category,
      date: values.date,
    }
  }

  /**
   * In edit mode: whether the value that *would be saved* differs from the
   * original. So `12.50` vs `12.5`, or an extra space, don't count as a change.
   */
  const hasChanges = computed(() => {
    const original = editing.value
    if (original === null) return false
    const input = toExpenseInput()
    return (
      input.description !== original.description ||
      input.amount !== original.amount ||
      input.category !== original.category ||
      input.date !== original.date
    )
  })

  /**
   * The button stays clickable until the first submit attempt; after that
   * it's disabled while there are errors. In edit mode it's also disabled
   * until something changed (see UX rules in CLAUDE.md).
   */
  const canSubmit = computed(
    () => (!submitAttempted.value || isValid.value) && (!isEditing.value || hasChanges.value),
  )

  function markTouched(field: FormField): void {
    touched[field] = true
  }

  /** Back to an empty form in add mode. */
  function reset(): void {
    Object.assign(values, emptyValues())
    Object.assign(touched, untouched())
    submitAttempted.value = false
    editing.value = null
  }

  /** Loads an expense into the form and switches to edit mode. */
  function startEdit(expense: Readonly<Expense>): void {
    reset()
    editing.value = { ...expense }
    Object.assign(values, {
      description: expense.description,
      amount: String(expense.amount),
      category: expense.category,
      date: expense.date,
    })
  }

  /**
   * Marks a submit attempt. If the form is valid, adds the expense (or, in
   * edit mode, saves the changes) and resets the form. Returns whether it saved.
   */
  function submit(): boolean {
    submitAttempted.value = true
    if (!isValid.value) return false

    const original = editing.value
    if (original === null) {
      actions.addExpense(toExpenseInput())
    } else {
      if (!hasChanges.value) return false
      actions.updateExpense({ ...toExpenseInput(), id: original.id })
    }
    reset()
    return true
  }

  return {
    values,
    touched,
    submitAttempted,
    errors,
    visibleErrors,
    isValid,
    isEditing,
    editingId,
    hasChanges,
    canSubmit,
    markTouched,
    reset,
    startEdit,
    submit,
  }
}

/** Everything `useExpenseForm` returns, so components can receive it as one prop. */
export type ExpenseFormState = ReturnType<typeof useExpenseForm>
