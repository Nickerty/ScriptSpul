import { computed, readonly, ref, watch } from 'vue'
import type { Expense, ExpenseInput } from '@/types/expense'
import { isCategory, isValidIsoDate, validateDescription } from '@/utils/validation'

export const STORAGE_KEY = 'expense-tracker'
export const CORRUPT_KEY = 'expense-tracker-corrupt'

export const WARNINGS = {
  unavailable: "Your expenses can't be saved in this browser.",
  corrupt: `Your saved expenses couldn't be read, so the list starts empty. The old data was kept in the browser under "${CORRUPT_KEY}".`,
  quota: "Storage is full: your latest changes aren't saved",
  saveFailed: "Something went wrong while saving: your latest changes aren't saved",
} as const

/**
 * Returns localStorage if it can be used, or `null` if it can't
 * (e.g. blocked by the browser, where even reading it throws).
 */
function getLocalStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null
    const probe = `${STORAGE_KEY}-probe`
    localStorage.setItem(probe, probe)
    localStorage.removeItem(probe)
    return localStorage
  } catch (error) {
    // A full storage still works for reading; saving will warn about it then.
    return isQuotaExceeded(error) ? localStorage : null
  }
}

function isQuotaExceeded(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
  )
}

/** Checks one stored item and returns a clean copy, or `null` if it's invalid. */
function toValidExpense(item: unknown): Expense | null {
  if (typeof item !== 'object' || item === null) return null
  const { id, description, amount, category, date } = item as Record<string, unknown>
  if (typeof id !== 'string' || id === '') return null
  if (typeof description !== 'string' || validateDescription(description) !== null) return null
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return null
  if (!isCategory(category)) return null
  if (typeof date !== 'string' || !isValidIsoDate(date)) return null
  return { id, description: description.trim(), amount, category, date }
}

interface LoadResult {
  expenses: Expense[]
  warning: string | null
}

function load(storage: Storage | null): LoadResult {
  if (storage === null) return { expenses: [], warning: WARNINGS.unavailable }

  let raw: string | null
  try {
    raw = storage.getItem(STORAGE_KEY)
  } catch {
    return { expenses: [], warning: WARNINGS.unavailable }
  }
  if (raw === null) return { expenses: [], warning: null }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    parsed = undefined
  }
  if (!Array.isArray(parsed)) {
    // Keep the unreadable data so nothing is lost, and start empty.
    try {
      storage.setItem(CORRUPT_KEY, raw)
    } catch {
      // Nothing more we can do; the original key still holds it until the next save.
    }
    return { expenses: [], warning: WARNINGS.corrupt }
  }

  // Skip invalid items (and repeated ids); keep the valid ones.
  const expenses: Expense[] = []
  const seenIds = new Set<string>()
  for (const item of parsed) {
    const expense = toValidExpense(item)
    if (expense !== null && !seenIds.has(expense.id)) {
      seenIds.add(expense.id)
      expenses.push(expense)
    }
  }
  return { expenses, warning: null }
}

export interface UseExpensesOptions {
  /** Where to save. Defaults to localStorage; `null` means "not available". Tests pass their own. */
  storage?: Storage | null
}

/**
 * Owns the expense list: the single source of truth.
 * The list is exposed read-only; it only changes through the functions below.
 * Every change replaces the array (and the changed item) with a new one,
 * so nothing is ever mutated in place.
 *
 * Changes are optimistic: the list (and so the whole UI) updates first, then a
 * watcher saves it. If saving fails, the change stays in memory, a warning is
 * shown, and the next change tries again.
 */
export function useExpenses(options: UseExpensesOptions = {}) {
  const storage = options.storage !== undefined ? options.storage : getLocalStorage()
  const loaded = load(storage)

  const expenses = ref<Expense[]>(loaded.expenses)
  /** A problem found while loading (storage unavailable, corrupt data). */
  const loadWarning = ref<string | null>(loaded.warning)
  /** A problem with the latest save; cleared by the next successful save. */
  const saveWarning = ref<string | null>(null)
  const storageWarning = computed(() => saveWarning.value ?? loadWarning.value)

  function save(list: Expense[]): void {
    if (storage === null) return
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(list))
      saveWarning.value = null
    } catch (error) {
      saveWarning.value = isQuotaExceeded(error) ? WARNINGS.quota : WARNINGS.saveFailed
    }
  }

  // Every change replaces the array, so watching the ref itself catches them all.
  watch(expenses, save)

  function addExpense(input: ExpenseInput): Expense {
    const expense: Expense = { ...input, id: crypto.randomUUID() }
    expenses.value = [...expenses.value, expense]
    return expense
  }

  function updateExpense(updated: Expense): void {
    expenses.value = expenses.value.map((expense) =>
      expense.id === updated.id ? { ...updated } : expense,
    )
  }

  function deleteExpense(id: string): void {
    expenses.value = expenses.value.filter((expense) => expense.id !== id)
  }

  return {
    expenses: readonly(expenses),
    storageWarning,
    addExpense,
    updateExpense,
    deleteExpense,
  }
}
