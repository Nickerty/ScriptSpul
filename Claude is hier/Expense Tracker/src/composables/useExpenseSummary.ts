import { computed, type Ref } from 'vue'
import { Category, type Expense } from '@/types/expense'
import { toCents } from '@/utils/format'

export type CategoryTotals = Record<Category, number>

/**
 * The overall total and the total per category, in euros.
 * Always over *all* expenses (not the filtered ones), and summed in whole
 * cents so 0.10 + 0.20 is exactly 0.30.
 */
export function useExpenseSummary(expenses: Readonly<Ref<readonly Expense[]>>) {
  const centsPerCategory = computed(() => {
    const cents = Object.fromEntries(
      Object.values(Category).map((category) => [category, 0]),
    ) as CategoryTotals
    for (const expense of expenses.value) {
      cents[expense.category] += toCents(expense.amount)
    }
    return cents
  })

  const categoryTotals = computed<CategoryTotals>(() => {
    const totals = { ...centsPerCategory.value }
    for (const category of Object.values(Category)) {
      totals[category] = totals[category] / 100
    }
    return totals
  })

  const total = computed(
    () => Object.values(centsPerCategory.value).reduce((sum, cents) => sum + cents, 0) / 100,
  )

  return {
    total,
    categoryTotals,
  }
}
