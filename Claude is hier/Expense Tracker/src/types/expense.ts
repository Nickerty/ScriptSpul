export enum Category {
  Food = 'Food',
  Transport = 'Transport',
  Entertainment = 'Entertainment',
  Other = 'Other',
}

export interface Expense {
  /** From `crypto.randomUUID()`. */
  id: string
  description: string
  /** In euros. */
  amount: number
  category: Category
  /** Format `YYYY-MM-DD`. */
  date: string
}

/** What the form produces: an expense without an id. */
export type ExpenseInput = Omit<Expense, 'id'>

export type CategoryFilter = Category | 'All'

export type SortField = 'date' | 'amount'

export type SortOrder = 'asc' | 'desc'

export interface FilterOptions {
  category: CategoryFilter
  sortField: SortField
  sortOrder: SortOrder
}

export const DEFAULT_FILTERS: Readonly<FilterOptions> = {
  category: 'All',
  sortField: 'date',
  sortOrder: 'desc',
}
