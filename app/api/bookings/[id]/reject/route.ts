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
    if (booking.status !== 'PENDING') return jsonError('Booking was already processed', 409)

    const updated = await prisma.$transaction(async (tx) => {
      const claimed = await tx.booking.updateMany({
        where: { id, status: 'PENDING' },
        data: { status: 'REJECTED', rejectionReason: String(reason).trim() },
      })
      if (claimed.count !== 1) throw new Error('STATE_CONFLICT')
      const result = await tx.booking.findUniqueOrThrow({ where: { id } })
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
    if (error instanceof Error && error.message === 'STATE_CONFLICT') return jsonError('Booking was already processed', 409)
    return serverError(error, 'Failed to reject booking')
  }
}
