const amountFormatter = new Intl.NumberFormat('nl-NL', {
  style: 'currency',
  currency: 'EUR',
})

/** Formats an amount in euros, e.g. `12.5` → `€ 12,50`. */
export function formatAmount(amount: number): string {
  return amountFormatter.format(amount)
}

/**
 * Turns `YYYY-MM-DD` into `dd-mm-yyyy`.
 * Works on the string directly (no `Date`), so time zones can't shift the day.
 */
export function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}-${month}-${year}`
}

/** Converts euros to whole cents, so sums don't suffer from floating-point errors. */
export function toCents(amount: number): number {
  return Math.round(amount * 100)
}
