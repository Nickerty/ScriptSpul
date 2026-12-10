import { computed, reactive, type Ref } from 'vue'
import { DEFAULT_FILTERS, type Expense, type FilterOptions } from '@/types/expense'

/**
 * Owns the filter and sort options, and returns the expenses to show:
 * filtered by category first, then sorted. The original list is never changed.
 */
export function useExpenseFilters(expenses: Readonly<Ref<readonly Expense[]>>) {
  const filters = reactive<FilterOptions>({ ...DEFAULT_FILTERS })

  const visibleExpenses = computed<Expense[]>(() => {
    const { category, sortField, sortOrder } = filters
    const direction = sortOrder === 'asc' ? 1 : -1

    // filter() makes a new array, so sort() below can't touch the original list.
    const filtered = expenses.value.filter(
      (expense) => category === 'All' || expense.category === category,
    )

    return filtered.sort((a, b) => {
      // YYYY-MM-DD strings sort the same way as the dates they represent.
      const difference =
        sortField === 'date' ? a.date.localeCompare(b.date) : a.amount - b.amount
      return difference * direction
    })
  })

  return {
    filters,
    visibleExpenses,
  }
}

/** Everything `useExpenseFilters` returns, so components can receive it as one prop. */
export type ExpenseFiltersState = ReturnType<typeof useExpenseFilters>
