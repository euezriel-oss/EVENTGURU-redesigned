import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { saveUpload } from '@/lib/uploads'

const METHODS = ['GCASH', 'BANK_TRANSFER', 'CASH_ON_VISIT']

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    if (user.role !== 'CLIENT') return jsonError('Only clients can submit payments', 403)
    const form = await request.formData()
    const bookingId = String(form.get('bookingId') || '')
    const amount = Number(form.get('amount'))
    const method = String(form.get('method') || '')
    const referenceNumber = String(form.get('referenceNumber') || '').trim()
    const kind = form.get('kind') === 'CANCELLATION_FEE' ? 'CANCELLATION_FEE' : 'BOOKING'
    if (!bookingId || !Number.isFinite(amount) || amount <= 0 || !METHODS.includes(method) || !referenceNumber) {
      return jsonError('Booking, valid amount, method, and reference number are required', 400)
    }

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } })
    if (!booking) return jsonError('Booking not found', 404)
    if (booking.clientId !== user.id) return jsonError('Access denied', 403)

    let available = 0
    if (kind === 'BOOKING') {
      if (booking.status !== 'APPROVED') return jsonError('Payments are accepted only for approved bookings', 400)
      if (booking.totalPrice === null) return jsonError('Mr. E has not set the agreed total yet', 400)
      const pending = await prisma.payment.aggregate({
        where: { bookingId, kind: 'BOOKING', status: 'PENDING_CONFIRMATION' },
        _sum: { amount: true },
      })
      available = booking.totalPrice - booking.amountPaid - (pending._sum.amount || 0)
    } else {
      if (booking.status !== 'CANCELLED_WITH_FEE' || booking.cancellationWaived) return jsonError('No cancellation compensation is due', 400)
      const paid = await prisma.payment.aggregate({
        where: { bookingId, kind: 'CANCELLATION_FEE', status: { in: ['PENDING_CONFIRMATION', 'CONFIRMED'] } },
        _sum: { amount: true },
      })
      available = (booking.cancellationFee || 0) - (paid._sum.amount || 0)
    }
    if (amount > available) return jsonError(`Amount exceeds the available balance of PHP ${Math.max(0, available).toFixed(2)}`, 400)

    const proof = form.get('proofImage')
    let proofImageUrl: string | null = null
    if (proof instanceof File && proof.size > 0) proofImageUrl = (await saveUpload(proof, 'payment')).url
    if (method !== 'CASH_ON_VISIT' && !proofImageUrl) return jsonError('Upload proof of your GCash or bank payment', 400)

    const payment = await prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: { bookingId, amount, method: method as 'GCASH' | 'BANK_TRANSFER' | 'CASH_ON_VISIT', referenceNumber, proofImageUrl, kind },
      })
      const admins = await tx.user.findMany({ where: { role: 'MASTER_ADMIN', isActive: true }, select: { id: true } })
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            type: 'PAYMENT_RECEIVED',
            title: 'Payment awaiting confirmation',
            message: `${user.firstName} ${user.lastName} submitted PHP ${amount.toLocaleString()} (${referenceNumber}).`,
            referenceId: created.id,
            referenceType: 'payment',
          },
        })
      }
      return created
    })
    return NextResponse.json({ payment }, { status: 201 })
  } catch (error) {
    return serverError(error, 'Failed to record payment')
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    if (user.role === 'SUB_ADMIN') return jsonError('Sub admins cannot access payments', 403)
    const status = new URL(request.url).searchParams.get('status')
    const payments = await prisma.payment.findMany({
      where: {
        ...(user.role === 'CLIENT' ? { booking: { clientId: user.id } } : {}),
        ...(status && status !== 'ALL' ? { status: status as 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'REJECTED' } : {}),
      },
      include: {
        receipt: true,
        booking: {
          include: {
            client: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
            package: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ payments })
  } catch (error) {
    return serverError(error, 'Failed to fetch payments')
  }
}
