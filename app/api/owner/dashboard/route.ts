import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { serverError } from '@/lib/api'
import { todayManila } from '@/lib/dates'

export async function GET() {
  try {
    const user = await requireMasterAdmin()
    const today = todayManila()
    const month = today.slice(0, 7)
    const [pendingBookingsCount, pendingPaymentsCount, bookings, nextEvents, unreadChats, unreadNotifications, monthPayments] = await Promise.all([
      prisma.booking.count({ where: { status: 'PENDING' } }),
      prisma.payment.count({ where: { status: 'PENDING_CONFIRMATION' } }),
      prisma.booking.findMany({ where: { status: { in: ['APPROVED', 'COMPLETED'] } }, select: { remainingBalance: true } }),
      prisma.booking.findMany({ where: { eventDate: { gte: today }, status: 'APPROVED' }, include: { client: { select: { firstName: true, lastName: true, phone: true } }, package: { select: { name: true } } }, orderBy: { eventDate: 'asc' }, take: 5 }),
      prisma.chatMessage.count({ where: { sender: { role: 'CLIENT' }, readAt: null } }),
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
      prisma.payment.findMany({ where: { status: 'CONFIRMED', updatedAt: { gte: new Date(`${month}-01T00:00:00+08:00`) } }, select: { amount: true } }),
    ])
    return NextResponse.json({
      pendingBookingsCount, pendingPaymentsCount, unreadChats, unreadNotifications,
      totalUnpaidBalance: bookings.reduce((sum, booking) => sum + (booking.remainingBalance || 0), 0),
      thisMonthSales: monthPayments.reduce((sum, payment) => sum + payment.amount, 0),
      nextEvents,
    })
  } catch (error) { return serverError(error, 'Failed to load owner dashboard') }
}
