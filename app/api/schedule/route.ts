import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { getSettings } from '@/lib/settings'
import type { Prisma } from '@prisma/client'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const month = searchParams.get('month') // e.g. "2026-11"

    const where: Prisma.BookingWhereInput = {
      status: { in: user.role === 'SUB_ADMIN' ? ['APPROVED', 'COMPLETED'] : ['APPROVED', 'PENDING', 'COMPLETED'] },
    }

    if (month) {
      where.eventDate = { startsWith: month }
    }

    if (user.role === 'CLIENT') {
      where.clientId = user.id
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        package: { select: { id: true, name: true } },
        client: { select: { firstName: true, lastName: true, phone: true } },
      },
      orderBy: { eventDate: 'asc' },
    })

    const { maxEventsPerDay } = await getSettings()

    // Group counts by date (yyyy-mm-dd)
    const eventsByDate: Record<string, number> = {}
    bookings.forEach((b) => {
      eventsByDate[b.eventDate] = (eventsByDate[b.eventDate] || 0) + 1
    })

    const responseBookings = user.role === 'SUB_ADMIN'
      ? bookings.map((booking) => ({
          id: booking.id,
          eventDate: booking.eventDate,
          eventType: booking.eventType,
          venue: booking.venue,
          expectedGuestCount: booking.expectedGuestCount,
          preferredTheme: booking.preferredTheme,
          status: booking.status,
          package: booking.package ? { name: booking.package.name } : null,
          client: { firstName: booking.client.firstName, lastName: booking.client.lastName },
        }))
      : bookings

    return NextResponse.json({
      bookings: responseBookings,
      eventsByDate,
      maxEventsPerDay,
    })
  } catch (error) {
    console.error('Schedule error:', error)
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
  }
}
