import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getSettings } from '@/lib/settings'
import { formatPeso, roundMoney } from '@/lib/money'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const booking = await prisma.booking.findUnique({ where: { id }, include: { cancellationAgreement: true } })
    if (!booking) return jsonError('Booking not found', 404)
    if (user.role !== 'CLIENT' || booking.clientId !== user.id) return jsonError('Only the booking client can cancel', 403)
    if (!['PENDING', 'APPROVED'].includes(booking.status)) return jsonError('This booking cannot be cancelled', 400)

    const withFee = booking.status === 'APPROVED'
    // The client agreed to the amount captured at booking time, not today's setting.
    // Fall back to the current setting only when no agreement was recorded.
    const settings = await getSettings()
    const fee = withFee ? roundMoney(booking.cancellationAgreement?.amount ?? settings.cancellationFee) : 0
    const updated = await prisma.$transaction(async (tx) => {
      // Status-guarded update: a concurrent double-cancel only applies once.
      const result = await tx.booking.updateMany({
        where: { id, status: booking.status },
        data: {
          status: withFee ? 'CANCELLED_WITH_FEE' : 'CANCELLED',
          cancellationFee: fee,
          cancellationWaived: false,
        },
      })
      if (result.count !== 1) throw new Error('CANCEL_CONFLICT')
      await tx.bookingChangeLog.create({
        data: {
          bookingId: id,
          userId: user.id,
          fieldName: 'status',
          oldValue: booking.status,
          newValue: withFee ? 'CANCELLED_WITH_FEE' : 'CANCELLED',
          changeDescription: withFee ? `Cancelled after approval; PHP ${formatPeso(fee)} compensation recorded` : 'Pending booking cancelled free of charge',
        },
      })
      const admins = await tx.user.findMany({ where: { role: 'MASTER_ADMIN', isActive: true }, select: { id: true } })
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            type: 'BOOKING_CANCELLED',
            title: withFee ? 'Approved booking cancelled' : 'Pending request cancelled',
            message: `${user.firstName} ${user.lastName} cancelled the event on ${booking.eventDate}.${withFee ? ` PHP ${formatPeso(fee)} compensation is pending.` : ''}`,
            referenceId: id,
            referenceType: 'booking',
          },
        })
      }
      return tx.booking.findUnique({ where: { id } })
    })
    return NextResponse.json({ booking: updated, fee })
  } catch (error) {
    if (error instanceof Error && error.message === 'CANCEL_CONFLICT') return jsonError('This booking was already updated. Refresh and try again.', 409)
    return serverError(error, 'Failed to cancel booking')
  }
}
