import { prisma } from './prisma'
import { isValidDateString, todayManila } from './dates'

export async function getDateBlock(date: string, excludeBookingId?: string) {
  if (!isValidDateString(date)) return { blocked: true, reason: 'Invalid event date' }
  if (date < todayManila()) return { blocked: true, reason: 'Past dates are unavailable' }

  const blockedDate = await prisma.blockedDate.findUnique({ where: { date } })
  if (blockedDate) return { blocked: true, reason: blockedDate.reason || 'Mr. E has blocked this date' }

  const approved = await prisma.booking.findFirst({
    where: {
      eventDate: date,
      status: 'APPROVED',
      ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
    },
    select: { id: true },
  })
  return approved
    ? { blocked: true, reason: 'Another approved event already reserves this date' }
    : { blocked: false, reason: null }
}

export function parseTimeline(value: string): Record<string, unknown> {
  try {
    return JSON.parse(value || '{}') as Record<string, unknown>
  } catch {
    return {}
  }
}

export function paymentLabel(totalPrice: number | null, amountPaid: number, remainingBalance: number | null) {
  if (totalPrice === null || remainingBalance === null) return 'QUOTE PENDING'
  if (remainingBalance <= 0 && totalPrice > 0) return 'PAID'
  if (amountPaid > 0) return 'PARTIAL'
  return 'UNPAID'
}
