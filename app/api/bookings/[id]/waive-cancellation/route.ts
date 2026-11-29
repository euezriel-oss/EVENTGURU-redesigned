import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireMasterAdmin()
    const { id } = await params
    const { reason } = await request.json()
    if (!String(reason || '').trim()) return jsonError('A written reason is required', 400)
    const booking = await prisma.booking.findUnique({ where: { id } })
    if (!booking || booking.status !== 'CANCELLED_WITH_FEE') return jsonError('No cancellable fee was found', 404)
    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.booking.update({
        where: { id },
        data: { cancellationWaived: true, cancellationReason: String(reason).trim() },
      })
      await tx.bookingChangeLog.create({
        data: {
          bookingId: id,
          userId: user.id,
          fieldName: 'cancellationWaived',
          oldValue: 'false',
          newValue: 'true',
          changeDescription: `Cancellation compensation waived: ${String(reason).trim()}`,
        },
      })
      await tx.notification.create({
        data: {
          userId: booking.clientId,
          type: 'BOOKING_CANCELLED',
          title: 'Cancellation compensation waived',
          message: `Mr. E waived your cancellation compensation. Reason: ${String(reason).trim()}`,
          referenceId: id,
          referenceType: 'booking',
        },
      })
      return result
    })
    return NextResponse.json({ booking: updated })
  } catch (error) {
    return serverError(error, 'Failed to waive cancellation compensation')
  }
}
