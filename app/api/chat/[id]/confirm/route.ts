import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth()
    const { id } = await params
    const thread = await prisma.chatThread.findUnique({ where: { id }, include: { booking: { include: { package: true, addOns: { include: { addOn: true } } } } } })
    if (!thread || user.role !== 'CLIENT' || thread.clientId !== user.id) return jsonError('Access denied', 403)
    if (!thread.booking) return jsonError('Confirm details is available for booking chats', 400)
    const confirmedAt = new Date()
    const snapshot = JSON.stringify({
      eventType: thread.booking.eventType,
      eventDate: thread.booking.eventDate,
      venue: thread.booking.venue,
      expectedGuestCount: thread.booking.expectedGuestCount,
      preferredTheme: thread.booking.preferredTheme,
      notes: thread.booking.notes,
      package: thread.booking.package?.name,
      addOns: thread.booking.addOns.map((item) => ({ name: item.addOn.name, quantity: item.quantity })),
      decorWishes: thread.booking.decorWishes,
      budgetRange: thread.booking.budgetRange,
    })
    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: thread.booking!.id },
        data: { detailsConfirmedBy: user.id, detailsConfirmedAt: confirmedAt, detailsSnapshot: snapshot },
      })
      await tx.chatThread.update({ where: { id }, data: { status: 'DETAILS_CONFIRMED' } })
      await tx.chatMessage.create({
        data: { threadId: id, senderId: user.id, content: `Booking details confirmed at ${confirmedAt.toISOString()}`, messageType: 'DETAILS_CONFIRMED' },
      })
      const admins = await tx.user.findMany({ where: { role: 'MASTER_ADMIN', isActive: true }, select: { id: true } })
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            type: 'CHAT_DETAILS_CONFIRMED',
            title: 'Client confirmed event details',
            message: `${user.firstName} ${user.lastName} confirmed the booking details for ${thread.booking!.eventDate}.`,
            referenceId: id,
            referenceType: 'chat',
          },
        })
      }
    })
    return NextResponse.json({ success: true, confirmedAt, snapshot: JSON.parse(snapshot) })
  } catch (error) {
    return serverError(error, 'Failed to confirm details')
  }
}
