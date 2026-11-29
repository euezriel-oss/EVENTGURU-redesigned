import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getSettings } from '@/lib/settings'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const booking = await prisma.booking.findUnique({ where: { id } })
    if (!booking) return jsonError('Booking not found', 404)
    if (user.role !== 'CLIENT' || booking.clientId !== user.id) return jsonError('Only the booking client can cancel', 403)
    if (!['PENDING', 'APPROVED'].includes(booking.status)) return jsonError('This booking cannot be cancelled', 400)

    const withFee = booking.status === 'APPROVED'
    const settings = await getSettings()
    const fee = withFee ? settings.cancellationFee : 0
    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.booking.update({
        where: { id },
        data: {
          status: withFee ? 'CANCELLED_WITH_FEE' : 'CANCELLED',
          cancellationFee: withFee ? fee : 0,
          cancellationWaived: false,
        },
      })
      await tx.bookingChangeLog.create({
        data: {
          bookingId: id,
          userId: user.id,
          fieldName: 'status',
          oldValue: booking.status,
          newValue: result.status,
          changeDescription: withFee ? `Cancelled after approval; PHP ${fee} compensation recorded` : 'Pending booking cancelled free of charge',
        },
      })
      const admins = await tx.user.findMany({ where: { role: 'MASTER_ADMIN', isActive: true }, select: { id: true } })
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            type: 'BOOKING_CANCELLED',
            title: withFee ? 'Approved booking cancelled' : 'Pending request cancelled',
            message: `${user.firstName} ${user.lastName} cancelled the event on ${booking.eventDate}.${withFee ? ` PHP ${fee} compensation is pending.` : ''}`,
            referenceId: id,
            referenceType: 'booking',
          },
        })
      }
      return result
    })
    return NextResponse.json({ booking: updated, fee })
  } catch (error) {
    return serverError(error, 'Failed to cancel booking')
  }
}
