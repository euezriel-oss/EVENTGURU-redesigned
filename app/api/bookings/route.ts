import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getDateBlock } from '@/lib/bookings'
import { getSettings } from '@/lib/settings'
import { saveUploads } from '@/lib/uploads'
import { createNotification } from '@/lib/notifications'

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    if (user.role !== 'CLIENT') return jsonError('Only clients can submit booking requests', 403)

    const isMultipart = request.headers.get('content-type')?.includes('multipart/form-data')
    const form = isMultipart ? await request.formData() : null
    const body = form ? Object.fromEntries(form.entries()) : await request.json()
    const value = (key: string) => body[key]
    const type = value('type') === 'CUSTOM' ? 'CUSTOM' : 'PACKAGE'
    const packageId = String(value('packageId') || '') || null
    const eventType = String(value('eventType') || '').trim()
    const eventDate = String(value('eventDate') || '').slice(0, 10)
    const venue = String(value('venue') || '').trim()
    const expectedGuestCount = Number(value('expectedGuestCount'))
    const agreementAccepted = value('agreementAccepted') === true || value('agreementAccepted') === 'true'

    if (!eventType || !eventDate || !venue || !Number.isInteger(expectedGuestCount) || expectedGuestCount < 1) {
      return jsonError('Event type, date, venue, and a valid guest count are required', 400)
    }
    if (type === 'PACKAGE' && !packageId) return jsonError('Choose a package', 400)
    if (!agreementAccepted) return jsonError('You must accept the cancellation agreement before booking', 400)

    if (type === 'PACKAGE') {
      const pkg = await prisma.eventPackage.findFirst({ where: { id: packageId!, isActive: true } })
      if (!pkg) return jsonError('The selected package is unavailable', 400)
    }

    const dateBlock = await getDateBlock(eventDate)
    if (dateBlock.blocked) return jsonError(dateBlock.reason || 'This date is unavailable', 409)

    let referencePhotos: string[] = []
    if (form) {
      const files = form.getAll('referencePhotos').filter((entry): entry is File => entry instanceof File)
      if (files.length > 6) return jsonError('Upload up to 6 reference photos', 400)
      referencePhotos = (await saveUploads(files, 'reference')).map((file) => file.url)
    }

    const selectedAddOnsRaw = value('selectedAddOns')
    let selectedAddOns: Array<{ addOnId: string; quantity?: number }> = []
    if (Array.isArray(selectedAddOnsRaw)) {
      selectedAddOns = selectedAddOnsRaw as Array<{ addOnId: string; quantity?: number }>
    } else {
      try {
        selectedAddOns = JSON.parse(String(selectedAddOnsRaw || '[]'))
      } catch {
        return jsonError('Invalid add-on selection', 400)
      }
    }
    if (!Array.isArray(selectedAddOns) || selectedAddOns.length > 50 || selectedAddOns.some((item) => !item || typeof item.addOnId !== 'string')) {
      return jsonError('Invalid add-on selection', 400)
    }
    const addOnIds = selectedAddOns.map((item) => item.addOnId)
    const existingAddOns = addOnIds.length
      ? await prisma.addOn.findMany({ where: { id: { in: addOnIds } }, select: { id: true } })
      : []
    if (existingAddOns.length !== new Set(addOnIds).size) return jsonError('A selected add-on is invalid or inactive', 400)

    const settings = await getSettings()
    const booking = await prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          clientId: user.id,
          packageId: type === 'PACKAGE' ? packageId : null,
          type,
          eventType,
          eventDate,
          venue,
          expectedGuestCount,
          preferredTheme: String(value('preferredTheme') || '') || null,
          budget: value('budget') ? Number(value('budget')) : null,
          budgetRange: String(value('budgetRange') || '') || null,
          notes: String(value('notes') || '') || null,
          decorWishes: String(value('decorWishes') || '') || null,
          referencePhotos: JSON.stringify(referencePhotos),
          status: 'PENDING',
          statusTimeline: JSON.stringify({ requestSent: new Date().toISOString() }),
          totalPrice: null,
          remainingBalance: null,
          cancellationAgreed: true,
          addOns: {
            create: selectedAddOns.map((item) => ({
              addOnId: item.addOnId,
              quantity: Math.max(1, Math.min(100, Number(item.quantity) || 1)),
            })),
          },
          chatThread: { create: { clientId: user.id } },
          cancellationAgreement: {
            create: {
              clientId: user.id,
              version: settings.agreementVersion,
              amount: settings.cancellationFee,
            },
          },
        },
      })
      await createNotification({
        userId: user.id,
        type: 'BOOKING_REQUEST',
        title: 'Booking request sent',
        message: `Your ${type === 'CUSTOM' ? 'custom event plan' : 'package booking'} for ${eventDate} was sent to Mr. E.`,
        referenceId: created.id,
        referenceType: 'booking',
      }, tx)
      const admins = await tx.user.findMany({ where: { role: 'MASTER_ADMIN', isActive: true }, select: { id: true } })
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            type: 'BOOKING_REQUEST',
            title: 'New booking request',
            message: `${user.firstName} ${user.lastName} requested ${eventDate}.`,
            referenceId: created.id,
            referenceType: 'booking',
          },
        })
      }
      return created
    })

    return NextResponse.json({ booking }, { status: 201 })
  } catch (error) {
    return serverError(error, 'Failed to create booking')
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)

    const { searchParams } = new URL(request.url)
    const where: Record<string, unknown> = {}
    if (user.role === 'CLIENT') where.clientId = user.id
    if (user.role === 'SUB_ADMIN') where.status = { in: ['APPROVED', 'COMPLETED'] }
    if (searchParams.get('status') && user.role !== 'SUB_ADMIN') where.status = searchParams.get('status')
    if (searchParams.get('type')) where.type = searchParams.get('type')
    if (searchParams.get('date')) where.eventDate = searchParams.get('date')

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        package: true,
        client: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        addOns: { include: { addOn: true } },
        payments: user.role === 'SUB_ADMIN' ? false : { include: { receipt: true }, orderBy: { createdAt: 'desc' as const } },
        receipts: user.role === 'SUB_ADMIN' ? false : true,
        ratings: { take: 1 },
        cancellationAgreement: true,
      },
      orderBy: { eventDate: 'asc' },
    })

    const safeBookings = user.role === 'SUB_ADMIN'
      ? bookings.map((booking) => ({
          id: booking.id,
          type: booking.type,
          eventType: booking.eventType,
          eventDate: booking.eventDate,
          venue: booking.venue,
          expectedGuestCount: booking.expectedGuestCount,
          preferredTheme: booking.preferredTheme,
          status: booking.status,
          package: booking.package ? { name: booking.package.name } : null,
          client: { firstName: booking.client.firstName, lastName: booking.client.lastName },
        }))
      : bookings

    const settings = await getSettings()
    const responseBookings = user.role === 'MASTER_ADMIN' || settings.showPackagePrices ? safeBookings : (safeBookings as typeof bookings).map((booking) => ({
      ...booking,
      package: booking.package ? { ...booking.package, basePrice: null } : null,
      addOns: booking.addOns?.map((item) => ({ ...item, addOn: { ...item.addOn, price: null } })) || [],
    }))
    return NextResponse.json({ bookings: responseBookings })
  } catch (error) {
    return serverError(error, 'Failed to fetch bookings')
  }
}
