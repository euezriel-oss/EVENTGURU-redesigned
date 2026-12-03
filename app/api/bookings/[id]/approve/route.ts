import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getDateBlock, parseTimeline } from '@/lib/bookings'
import { getSettings } from '@/lib/settings'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireMasterAdmin()
    const { id } = await params
    const booking = await prisma.booking.findUnique({ where: { id }, include: { package: true } })
    if (!booking) return jsonError('Booking not found', 404)
    if (booking.status !== 'PENDING') return jsonError('Only pending bookings can be approved', 400)
    const block = await getDateBlock(booking.eventDate, id)
    if (block.blocked) return jsonError(block.reason || 'Date unavailable', 409)

    const settings = await getSettings()
    const updated = await prisma.$transaction(async (tx) => {
      // Recheck inside the transaction so two approvals cannot both pass the initial check.
      const conflict = await tx.booking.findFirst({
        where: { eventDate: booking.eventDate, status: 'APPROVED', id: { not: id } },
        select: { id: true },
      })
      if (conflict) throw new Error('DATE_CONFLICT')
      const timeline = { ...parseTimeline(booking.statusTimeline), approved: new Date().toISOString() }
      const claimed = await tx.booking.updateMany({
        where: { id, status: 'PENDING' },
        data: { status: 'APPROVED', rejectionReason: null, statusTimeline: JSON.stringify(timeline) },
      })
      if (claimed.count !== 1) throw new Error('STATE_CONFLICT')
      const result = await tx.booking.findUniqueOrThrow({ where: { id } })
      const competitors = await tx.booking.findMany({
        where: { eventDate: booking.eventDate, status: 'PENDING', id: { not: id } },
        select: { id: true, clientId: true },
      })
      for (const competitor of competitors) {
        await tx.booking.update({
          where: { id: competitor.id },
          data: { status: 'DATE_UNAVAILABLE', rejectionReason: 'Date no longer available' },
        })
        await tx.notification.create({
          data: {
            userId: competitor.clientId,
            type: 'DATE_UNAVAILABLE',
            title: 'Date no longer available',
            message: `${booking.eventDate} was reserved by another approved event. Please choose another date.`,
            referenceId: competitor.id,
            referenceType: 'booking',
          },
        })
      }
      await tx.notification.create({
        data: {
          userId: booking.clientId,
          type: 'BOOKING_APPROVED',
          title: 'Booking approved',
          message: `Mr. E approved your event on ${booking.eventDate}. The default down payment is ${settings.downPaymentPercentage}% of the agreed total after your quote is set.`,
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
          newValue: 'APPROVED',
          changeDescription: 'Booking approved and date reserved',
        },
      })
      return result
    })
    return NextResponse.json({ booking: updated })
  } catch (error) {
    if (error instanceof Error && error.message === 'DATE_CONFLICT') return jsonError('Another approved event already reserves this date', 409)
    if (error instanceof Error && error.message === 'STATE_CONFLICT') return jsonError('Booking was already processed', 409)
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return jsonError('Another approved event already reserves this date', 409)
    }
    return serverError(error, 'Failed to approve booking')
  }
}
