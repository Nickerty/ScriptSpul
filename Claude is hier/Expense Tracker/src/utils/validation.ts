import { Category } from '@/types/expense'

/** Each validator returns an error message, or `null` when the value is valid. */
export type ValidationResult = string | null

export const DESCRIPTION_MAX_LENGTH = 100
export const AMOUNT_MAX_LENGTH = 10

export function validateDescription(value: string): ValidationResult {
  const trimmed = value.trim()
  if (trimmed === '') return 'Description is required'
  if (trimmed.length > DESCRIPTION_MAX_LENGTH) {
    return `Description can be at most ${DESCRIPTION_MAX_LENGTH} characters`
  }
  return null
}

/** `value` is the raw text from the amount input. */
export function validateAmount(value: string): ValidationResult {
  const trimmed = value.trim()
  if (trimmed === '') return 'Amount is required'
  if (trimmed.length > AMOUNT_MAX_LENGTH) {
    return `Amount can be at most ${AMOUNT_MAX_LENGTH} characters`
  }
  // Plain decimal notation only: no letters, no exponents like 1e5.
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(trimmed)) return 'Amount must be a number'
  if (Number(trimmed) <= 0) return 'Amount must be greater than 0'
  if (/\.\d{3,}$/.test(trimmed)) return 'Use at most 2 decimals'
  return null
}

export function isCategory(value: unknown): value is Category {
  return Object.values(Category).includes(value as Category)
}

export function validateCategory(value: string): ValidationResult {
  if (value === '') return 'Category is required'
  if (!isCategory(value)) return 'Choose a valid category'
  return null
}

/** True for a real calendar date written as `YYYY-MM-DD` (so `2026-02-30` is false). */
export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number) as [number, number, number]
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

/** Today's date in the user's own time zone, as `YYYY-MM-DD`. */
export function todayIso(now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function validateDate(value: string, today: string = todayIso()): ValidationResult {
  if (value === '') return 'Date is required'
  if (!isValidIsoDate(value)) return 'Enter a valid date'
  // YYYY-MM-DD strings sort the same way as the dates they represent.
  if (value > today) return "Date can't be in the future"
  return null
}
