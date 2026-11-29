import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireMasterAdmin()
    const { id } = await params
    const { reason } = await request.json()
    if (!String(reason || '').trim()) return jsonError('Rejection reason is required', 400)
    const booking = await prisma.booking.findUnique({ where: { id } })
    if (!booking) return jsonError('Booking not found', 404)
    if (booking.status !== 'PENDING') return jsonError('Only pending bookings can be rejected', 400)

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.booking.update({
        where: { id },
        data: { status: 'REJECTED', rejectionReason: String(reason).trim() },
      })
      await tx.notification.create({
        data: {
          userId: booking.clientId,
          type: 'BOOKING_REJECTED',
          title: 'Booking request declined',
          message: `Mr. E declined the request: ${String(reason).trim()}`,
          referenceId: id,
          referenceType: 'booking',
        },
      })
      await tx.bookingChangeLog.create({
        data: {
          bookingId: id,
          userId: user.id,
          fieldName: 'status',
          oldValue: booking.status,
          newValue: 'REJECTED',
          changeDescription: `Booking rejected: ${String(reason).trim()}`,
        },
      })
      return result
    })
    return NextResponse.json({ booking: updated })
  } catch (error) {
    return serverError(error, 'Failed to reject booking')
  }
}
