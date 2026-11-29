import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user || user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'bookings' // bookings | payments | schedule
    const from = searchParams.get('from') || ''
    const to = searchParams.get('to') || ''

    if (type === 'bookings') {
      // Build where clause for date filtering
      const where: Record<string, any> = {}
      if (from || to) {
        where.eventDate = {}
        if (from) where.eventDate.gte = from
        if (to) where.eventDate.lte = to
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
      const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0)
      const totalCollected = bookings.reduce((sum, b) => sum + b.amountPaid, 0)
      const totalOutstanding = bookings.reduce(
        (sum, b) => sum + (b.remainingBalance || 0),
        0
      )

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
      const where: Record<string, any> = {}
      if (from || to) {
        where.createdAt = {}
        if (from) where.createdAt.gte = new Date(from + 'T00:00:00')
        if (to) where.createdAt.lte = new Date(to + 'T23:59:59')
      }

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
        (sum, p) => sum + p.amount,
        0
      )
      const totalPendingAmount = pendingPayments.reduce(
        (sum, p) => sum + p.amount,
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
      const where: Record<string, any> = {
        status: { in: ['APPROVED', 'COMPLETED'] },
      }
      if (from || to) {
        where.eventDate = {}
        if (from) where.eventDate.gte = from
        if (to) where.eventDate.lte = to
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

      // Group by month
      const monthlyBreakdown: Record<
        string,
        { month: string; count: number; revenue: number }
      > = {}
      for (const b of bookings) {
        const monthKey = b.eventDate.substring(0, 7) // yyyy-mm
        if (!monthlyBreakdown[monthKey]) {
          const [y, m] = monthKey.split('-')
          const monthName = new Date(parseInt(y), parseInt(m) - 1).toLocaleString(
            'default',
            { month: 'long', year: 'numeric' }
          )
          monthlyBreakdown[monthKey] = { month: monthName, count: 0, revenue: 0 }
        }
        monthlyBreakdown[monthKey].count++
        monthlyBreakdown[monthKey].revenue += b.totalPrice || 0
      }

      return NextResponse.json({
        type: 'schedule',
        summary: {
          totalConfirmedEvents: bookings.length,
          totalScheduledRevenue: bookings.reduce(
            (sum, b) => sum + (b.totalPrice || 0),
            0
          ),
          monthlyBreakdown: Object.values(monthlyBreakdown),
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
