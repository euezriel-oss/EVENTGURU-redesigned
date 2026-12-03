import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function GET() {
  try {
    const user = await getSession()
    const ratings = await prisma.rating.findMany({
      where: !user ? { isPublic: true } : user.role === 'CLIENT' ? { clientId: user.id } : user.role === 'MASTER_ADMIN' ? {} : { id: '__forbidden__' },
      include: {
        client: { select: { firstName: true, lastName: true } },
        booking: { select: { id: true, eventDate: true, eventType: true, package: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    })
    const average = ratings.length ? ratings.reduce((sum, rating) => sum + rating.score, 0) / ratings.length : 0
    if (!user) {
      return NextResponse.json({
        ratings: ratings.map((rating) => {
          const lastInitial = Array.from(rating.client.lastName.trim())[0]
          return {
            id: rating.id,
            score: rating.score,
            comment: rating.comment,
            clientName: `${rating.client.firstName}${lastInitial ? ` ${lastInitial}.` : ''}`,
            eventType: rating.booking.eventType,
          }
        }),
        average,
      })
    }
    return NextResponse.json({ ratings, average })
  } catch (error) {
    return serverError(error, 'Failed to load ratings')
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth()
    if (user.role !== 'CLIENT') return jsonError('Only clients can rate events', 403)
    const { bookingId, score, comment } = await request.json()
    const numericScore = Number(score)
    if (!Number.isInteger(numericScore) || numericScore < 1 || numericScore > 5) return jsonError('Choose a score from 1 to 5', 400)
    const booking = await prisma.booking.findUnique({ where: { id: String(bookingId) } })
    if (!booking || booking.clientId !== user.id) return jsonError('Booking not found', 404)
    if (booking.status !== 'COMPLETED') return jsonError('Ratings open after the event is completed', 400)
    const existing = await prisma.rating.findUnique({ where: { bookingId: booking.id } })
    if (existing) return jsonError('This event already has a rating', 409)

    const rating = await prisma.$transaction(async (tx) => {
      const created = await tx.rating.create({
        data: { bookingId: booking.id, clientId: user.id, score: numericScore, comment: String(comment || '').trim() || null },
      })
      const admins = await tx.user.findMany({ where: { role: 'MASTER_ADMIN', isActive: true }, select: { id: true } })
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            type: 'RATING_RECEIVED',
            title: `New ${numericScore}-star rating`,
            message: `${user.firstName} ${user.lastName} rated the ${booking.eventDate} event.${comment ? ` Feedback: ${String(comment).trim()}` : ''}`,
            referenceId: created.id,
            referenceType: 'rating',
          },
        })
      }
      return created
    })
    return NextResponse.json({ rating }, { status: 201 })
  } catch (error) {
    return serverError(error, 'Failed to submit rating')
  }
}
