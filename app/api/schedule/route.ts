import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const month = searchParams.get('month') // e.g. "2026-11"

    const where: Record<string, any> = {
      status: { in: ['APPROVED', 'PENDING', 'COMPLETED'] },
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

    // Fetch MAX_EVENTS_PER_DAY setting
    const maxEventsSetting = await prisma.setting.findUnique({
      where: { key: 'MAX_EVENTS_PER_DAY' },
    })
    const maxEventsPerDay = maxEventsSetting ? parseInt(maxEventsSetting.value, 10) : 1

    // Group counts by date (yyyy-mm-dd)
    const eventsByDate: Record<string, number> = {}
    bookings.forEach((b) => {
      eventsByDate[b.eventDate] = (eventsByDate[b.eventDate] || 0) + 1
    })

    return NextResponse.json({
      bookings,
      eventsByDate,
      maxEventsPerDay,
    })
  } catch (error) {
    console.error('Schedule error:', error)
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
  }
}
