/**
 * Money helpers. PHP amounts are stored as Float in SQLite; every calculation
 * is rounded to 2 decimals and every comparison happens in integer centavos so
 * float error can never flip a payment decision.
 */

export function toCentavos(value: number): number {
  return Math.round((value + Number.EPSILON) * 100)
}

export function roundMoney(value: number): number {
  return toCentavos(value) / 100
}

export function sumMoney(values: Array<number | null | undefined>): number {
  return values.reduce<number>((total, value) => total + toCentavos(value ?? 0), 0) / 100
}

export function subtractMoney(a: number, b: number): number {
  return (toCentavos(a) - toCentavos(b)) / 100
}

/** Percentage of a total, rounded to whole centavos (e.g. a 30% down payment). */
export function percentageOf(total: number, percentage: number): number {
  return roundMoney((toCentavos(total) * percentage) / 100 / 100)
}

/** amount >= required, compared in centavos. */
export function moneyAtLeast(amount: number, required: number): boolean {
  return toCentavos(amount) >= toCentavos(required)
}

/** amount > limit, compared in centavos. */
export function moneyExceeds(amount: number, limit: number): boolean {
  return toCentavos(amount) > toCentavos(limit)
}

/** Locale-stable "1,234.56" formatting for notifications and messages. */
export function formatPeso(amount: number): string {
  return roundMoney(amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
