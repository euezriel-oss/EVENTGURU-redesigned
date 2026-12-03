/**
 * Normalize Philippine mobile numbers so 0977…, +63977…, and 63977… (with or
 * without spaces/dashes) all resolve to the same stored `09XXXXXXXXX` form.
 * Non-PH and otherwise invalid numbers return null.
 */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, '').replace(/^\+/, '')
  if (!digits) return null

  let national: string
  if (/^63\d{10}$/.test(digits)) national = `0${digits.slice(2)}`
  else if (/^0\d{10}$/.test(digits)) national = digits
  else if (/^9\d{9}$/.test(digits)) national = `0${digits}`
  else return null

  return /^09\d{9}$/.test(national) ? national : null
}
