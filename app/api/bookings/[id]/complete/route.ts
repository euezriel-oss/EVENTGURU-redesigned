import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { parseTimeline } from '@/lib/bookings'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireMasterAdmin()
    const { id } = await params
    const booking = await prisma.booking.findUnique({ where: { id } })
    if (!booking || booking.status !== 'APPROVED') return jsonError('Only approved bookings can be completed', 400)
    const updated = await prisma.$transaction(async (tx) => {
      const timeline = { ...parseTimeline(booking.statusTimeline), completed: new Date().toISOString() }
      const result = await tx.booking.update({ where: { id }, data: { status: 'COMPLETED', statusTimeline: JSON.stringify(timeline) } })
      await tx.bookingChangeLog.create({
        data: { bookingId: id, userId: user.id, fieldName: 'status', oldValue: 'APPROVED', newValue: 'COMPLETED', changeDescription: 'Event marked completed' },
      })
      await tx.notification.create({
        data: {
          userId: booking.clientId,
          type: 'SYSTEM',
          title: 'Event completed',
          message: 'Your event is complete. You can now rate your experience with Mr. E.',
          referenceId: id,
          referenceType: 'rating',
        },
      })
      return result
    })
    return NextResponse.json({ booking: updated })
  } catch (error) {
    return serverError(error, 'Failed to complete booking')
  }
}
