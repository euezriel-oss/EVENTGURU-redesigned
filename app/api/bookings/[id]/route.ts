import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getDateBlock } from '@/lib/bookings'
import { getSettings } from '@/lib/settings'
import { moneyExceeds, roundMoney, subtractMoney } from '@/lib/money'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    const { id } = await params
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        package: true,
        client: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        addOns: { include: { addOn: true } },
        payments: user.role === 'SUB_ADMIN' ? false : { include: { receipt: true }, orderBy: { createdAt: 'desc' as const } },
        receipts: user.role === 'SUB_ADMIN' ? false : { orderBy: { issuedAt: 'desc' as const } },
        ratings: { include: { client: { select: { firstName: true, lastName: true } } } },
        changeLogs: {
          include: { user: { select: { firstName: true, lastName: true, role: true } } },
          orderBy: { createdAt: 'desc' },
        },
        preparationTasks: user.role === 'SUB_ADMIN' ? false : { orderBy: { dueDate: 'asc' as const } },
        cancellationAgreement: true,
        chatThread: user.role === 'SUB_ADMIN' ? false : { select: { id: true } },
      },
    })
    if (!booking) return jsonError('Booking not found', 404)
    if (user.role === 'CLIENT' && booking.clientId !== user.id) return jsonError('Access denied', 403)
    if (user.role === 'SUB_ADMIN' && !['APPROVED', 'COMPLETED'].includes(booking.status)) return jsonError('Access denied', 403)

    if (user.role === 'SUB_ADMIN') {
      return NextResponse.json({
        booking: {
          id: booking.id,
          eventType: booking.eventType,
          eventDate: booking.eventDate,
          venue: booking.venue,
          expectedGuestCount: booking.expectedGuestCount,
          preferredTheme: booking.preferredTheme,
          status: booking.status,
          package: booking.package ? { name: booking.package.name } : null,
          client: { firstName: booking.client.firstName, lastName: booking.client.lastName },
        },
      })
    }
    const settings = await getSettings()
    const visibleBooking = user.role === 'MASTER_ADMIN' || settings.showPackagePrices ? booking : {
      ...booking,
      package: booking.package ? { ...booking.package, basePrice: null } : null,
      addOns: booking.addOns.map((item) => ({ ...item, addOn: { ...item.addOn, price: null } })),
    }
    return NextResponse.json({ booking: visibleBooking })
  } catch (error) {
    return serverError(error, 'Failed to fetch booking')
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireMasterAdmin()
    const { id } = await params
    const body = await request.json()
    const existing = await prisma.booking.findUnique({ where: { id } })
    if (!existing) return jsonError('Booking not found', 404)

    const updates: Record<string, unknown> = {}
    const changeLogs: Array<{ fieldName: string; oldValue: string; newValue: string; changeDescription: string }> = []
    const track = (field: string, label: string, next: unknown) => {
      const old = (existing as unknown as Record<string, unknown>)[field]
      if (next !== undefined && next !== old) {
        updates[field] = next
        changeLogs.push({
          fieldName: field,
          oldValue: old === null ? '' : String(old),
          newValue: next === null ? '' : String(next),
          changeDescription: `${label} changed`,
        })
      }
    }

    if (body.eventDate !== undefined) {
      const nextDate = String(body.eventDate).slice(0, 10)
      const block = await getDateBlock(nextDate, id)
      if (block.blocked) return jsonError(block.reason || 'Date unavailable', 409)
      track('eventDate', 'Event date', nextDate)
    }
    if (body.venue !== undefined) {
      if (!String(body.venue).trim()) return jsonError('Venue cannot be empty', 400)
      track('venue', 'Venue', String(body.venue).trim())
    }
    if (body.expectedGuestCount !== undefined) {
      const guests = Number(body.expectedGuestCount)
      if (!Number.isInteger(guests) || guests < 1) return jsonError('Invalid guest count', 400)
      track('expectedGuestCount', 'Guest count', guests)
    }
    track('preferredTheme', 'Theme', body.preferredTheme === undefined ? undefined : String(body.preferredTheme || '') || null)
    track('notes', 'Notes', body.notes === undefined ? undefined : String(body.notes || '') || null)

    if (body.totalPrice !== undefined) {
      const total = body.totalPrice === null || body.totalPrice === ''
        ? null
        : roundMoney(Number(body.totalPrice))
      if (total !== null && (!Number.isFinite(total) || total < 0 || moneyExceeds(existing.amountPaid, total))) {
        return jsonError('Agreed total must be valid and cannot be less than confirmed payments', 400)
      }
      track('totalPrice', 'Agreed total', total)
      updates.remainingBalance = total === null ? null : subtractMoney(total, existing.amountPaid)
    }
    if (body.downPaymentAmount !== undefined) {
      const amount = body.downPaymentAmount === null || body.downPaymentAmount === ''
        ? null
        : roundMoney(Number(body.downPaymentAmount))
      const total = updates.totalPrice === undefined ? existing.totalPrice : updates.totalPrice
      if (amount !== null && (!Number.isFinite(amount) || amount < 0 || (typeof total === 'number' && moneyExceeds(amount, total)))) {
        return jsonError('Invalid custom down payment amount', 400)
      }
      track('downPaymentAmount', 'Down payment amount', amount)
    }

    if (Object.keys(updates).length === 0) return NextResponse.json({ booking: existing, message: 'No changes made' })

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.booking.update({ where: { id }, data: updates })
      for (const log of changeLogs) {
        await tx.bookingChangeLog.create({ data: { bookingId: id, userId: user.id, ...log } })
      }
      await tx.notification.create({
        data: {
          userId: existing.clientId,
          type: 'SYSTEM',
          title: 'New updates',
          message: `Mr. E updated: ${changeLogs.map((log) => log.fieldName).join(', ')}.`,
          referenceId: id,
          referenceType: 'booking',
        },
      })
      return result
    })
    return NextResponse.json({ booking: updated })
  } catch (error) {
    return serverError(error, 'Failed to update booking')
  }
}
