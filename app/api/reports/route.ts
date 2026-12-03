import { NextRequest, NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { sumMoney } from '@/lib/money'
import { getSession } from '@/lib/session'
import { buildScheduleBreakdowns, sumNullable } from '@/lib/reports'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'bookings' // bookings | payments | schedule
    const from = searchParams.get('from') || ''
    const to = searchParams.get('to') || ''

    if (type === 'bookings') {
      // Build where clause for date filtering
      const where: Prisma.BookingWhereInput = from || to
        ? { eventDate: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }
        : {}

      const bookings = await prisma.booking.findMany({
        where,
        include: {
          client: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          package: {
            select: {
              name: true,
            },
          },
        },
        orderBy: { eventDate: 'desc' },
      })

      // Summary stats
      const totalBookings = bookings.length
      const pendingCount = bookings.filter((b) => b.status === 'PENDING').length
      const approvedCount = bookings.filter((b) => b.status === 'APPROVED').length
      const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length
      const rejectedCount = bookings.filter((b) => b.status === 'REJECTED').length
      const cancelledCount = bookings.filter((b) => b.status === 'CANCELLED').length
      const totalRevenue = sumNullable(bookings.map((b) => b.totalPrice))
      const totalCollected = sumMoney(bookings.map((b) => b.amountPaid))
      const totalOutstanding = sumNullable(bookings.map((b) => b.remainingBalance))

      return NextResponse.json({
        type: 'bookings',
        summary: {
          totalBookings,
          pendingCount,
          approvedCount,
          completedCount,
          rejectedCount,
          cancelledCount,
          totalRevenue,
          totalCollected,
          totalOutstanding,
        },
        data: bookings.map((b) => ({
          id: b.id,
          ref: b.id.slice(-6).toUpperCase(),
          clientName: `${b.client.firstName} ${b.client.lastName}`,
          clientEmail: b.client.email,
          clientPhone: b.client.phone,
          packageName: b.package?.name || 'Custom',
          eventType: b.eventType,
          eventDate: b.eventDate,
          venue: b.venue,
          guestCount: b.expectedGuestCount,
          status: b.status,
          totalPrice: b.totalPrice,
          amountPaid: b.amountPaid,
          remainingBalance: b.remainingBalance,
          createdAt: b.createdAt,
        })),
      })
    }

    if (type === 'payments') {
      // Date filter on payment createdAt
      const where: Prisma.PaymentWhereInput = from || to
        ? {
            createdAt: {
              ...(from ? { gte: new Date(from + 'T00:00:00') } : {}),
              ...(to ? { lte: new Date(to + 'T23:59:59') } : {}),
            },
          }
        : {}

      const payments = await prisma.payment.findMany({
        where,
        include: {
          booking: {
            include: {
              client: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
              package: {
                select: { name: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      const totalPayments = payments.length
      const confirmedPayments = payments.filter((p) => p.status === 'CONFIRMED')
      const pendingPayments = payments.filter(
        (p) => p.status === 'PENDING_CONFIRMATION'
      )
      const rejectedPayments = payments.filter((p) => p.status === 'REJECTED')
      const totalConfirmedAmount = confirmedPayments.reduce(
        (sum, p) => sumMoney([sum, p.amount]),
        0
      )
      const totalPendingAmount = pendingPayments.reduce(
        (sum, p) => sumMoney([sum, p.amount]),
        0
      )

      return NextResponse.json({
        type: 'payments',
        summary: {
          totalPayments,
          confirmedCount: confirmedPayments.length,
          pendingCount: pendingPayments.length,
          rejectedCount: rejectedPayments.length,
          totalConfirmedAmount,
          totalPendingAmount,
        },
        data: payments.map((p) => ({
          id: p.id,
          ref: p.referenceNumber,
          clientName: `${p.booking.client.firstName} ${p.booking.client.lastName}`,
          clientEmail: p.booking.client.email,
          packageName: p.booking.package?.name || 'Custom',
          bookingRef: p.bookingId.slice(-6).toUpperCase(),
          amount: p.amount,
          method: p.method,
          status: p.status,
          rejectionReason: p.rejectionReason,
          createdAt: p.createdAt,
        })),
      })
    }

    if (type === 'schedule') {
      // Schedule report: approved/completed bookings sorted by event date
      const where: Prisma.BookingWhereInput = {
        status: { in: ['APPROVED', 'COMPLETED'] },
        ...(from || to
          ? { eventDate: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }
          : {}),
      }

      const bookings = await prisma.booking.findMany({
        where,
        include: {
          client: {
            select: {
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          package: {
            select: { name: true },
          },
        },
        orderBy: { eventDate: 'asc' },
      })

      const { weeklyBreakdown, monthlyBreakdown } = buildScheduleBreakdowns(bookings)

      return NextResponse.json({
        type: 'schedule',
        summary: {
          totalConfirmedEvents: bookings.length,
          totalScheduledRevenue: sumNullable(bookings.map((b) => b.totalPrice)),
          weeklyBreakdown,
          monthlyBreakdown,
        },
        data: bookings.map((b) => ({
          id: b.id,
          ref: b.id.slice(-6).toUpperCase(),
          clientName: `${b.client.firstName} ${b.client.lastName}`,
          clientPhone: b.client.phone,
          packageName: b.package?.name || 'Custom',
          eventType: b.eventType,
          eventDate: b.eventDate,
          venue: b.venue,
          guestCount: b.expectedGuestCount,
          status: b.status,
          totalPrice: b.totalPrice,
        })),
      })
    }

    return NextResponse.json({ error: 'Invalid report type' }, { status: 400 })
  } catch (error) {
    console.error('Reports error:', error)
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    )
  }
}
