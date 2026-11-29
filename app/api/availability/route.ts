import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { serverError } from '@/lib/api'
import { todayManila } from '@/lib/dates'
import { getSettings } from '@/lib/settings'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    const month = new URL(request.url).searchParams.get('month') || todayManila().slice(0, 7)
    if (!/^\d{4}-\d{2}$/.test(month)) return NextResponse.json({ error: 'Invalid month' }, { status: 400 })

    const [approved, blocked, own] = await Promise.all([
      prisma.booking.findMany({
        where: { eventDate: { startsWith: month }, status: 'APPROVED' },
        select: { eventDate: true },
      }),
      prisma.blockedDate.findMany({ where: { date: { startsWith: month } }, select: { date: true, reason: true } }),
      user?.role === 'CLIENT'
        ? prisma.booking.findMany({
            where: {
              clientId: user.id,
              eventDate: { startsWith: month },
              status: { in: ['PENDING', 'APPROVED', 'COMPLETED'] },
            },
            select: { id: true, eventDate: true, status: true },
          })
        : [],
    ])

    return NextResponse.json({
      month,
      today: todayManila(),
      unavailableDates: [...new Set(approved.map((booking) => booking.eventDate))],
      blockedDates: blocked,
      ownBookings: own,
      settings: await getSettings(),
    })
  } catch (error) {
    return serverError(error, 'Failed to load availability')
  }
}
