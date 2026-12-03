import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getSession, requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { formatPeso, moneyExceeds, roundMoney, subtractMoney, sumMoney } from '@/lib/money'
import { removeUploads, saveUpload, type SavedUpload } from '@/lib/uploads'

const METHODS = ['GCASH', 'BANK_TRANSFER', 'CASH_ON_VISIT'] as const
const paymentSchema = z.object({
  bookingId: z.string().trim().min(1).max(100),
  amount: z.coerce.number().finite().positive().max(1_000_000_000_000),
  method: z.enum(METHODS),
  referenceNumber: z.string().trim().min(1).max(120),
  kind: z.enum(['BOOKING', 'CANCELLATION_FEE']).default('BOOKING'),
})
const paymentQuerySchema = z.object({
  status: z.union([
    z.enum(['PENDING_CONFIRMATION', 'CONFIRMED', 'REJECTED']),
    z.literal('ALL'),
  ]).optional(),
})

class PaymentSubmissionError extends Error {
  constructor(
    public code: 'NOT_FOUND' | 'ACCESS_DENIED' | 'NOT_APPROVED' | 'QUOTE_REQUIRED' | 'NO_FEE_DUE' | 'BALANCE_EXCEEDED',
    public available = 0,
  ) {
    super(code)
  }
}

export async function POST(request: NextRequest) {
  let uploadedFiles: SavedUpload[] = []
  try {
    const user = await requireAuth()
    if (user.role !== 'CLIENT') return jsonError('Only clients can submit payments', 403)
    let form: FormData
    try {
      form = await request.formData()
    } catch {
      return jsonError('Invalid payment request', 400)
    }
    const parsed = paymentSchema.safeParse(Object.fromEntries(form.entries()))
    if (!parsed.success) return jsonError('Booking, valid amount, method, and reference number are required', 400)
    const { bookingId, method, referenceNumber, kind } = parsed.data
    const amount = roundMoney(parsed.data.amount)

    const existingBooking = await prisma.booking.findUnique({ where: { id: bookingId }, select: { clientId: true } })
    if (!existingBooking) return jsonError('Booking not found', 404)
    if (existingBooking.clientId !== user.id) return jsonError('Access denied', 403)

    const proof = form.get('proofImage')
    if (method !== 'CASH_ON_VISIT' && (!(proof instanceof File) || proof.size === 0)) {
      return jsonError('Upload proof of your GCash or bank payment', 400)
    }
    if (proof instanceof File && proof.size > 0) uploadedFiles = [await saveUpload(proof, 'payment')]
    const proofImageUrl = uploadedFiles[0]?.url || null

    const payment = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: bookingId } })
      if (!booking) throw new PaymentSubmissionError('NOT_FOUND')
      if (booking.clientId !== user.id) throw new PaymentSubmissionError('ACCESS_DENIED')

      let available = 0
      if (kind === 'BOOKING') {
        if (booking.status !== 'APPROVED') throw new PaymentSubmissionError('NOT_APPROVED')
        if (booking.totalPrice === null) throw new PaymentSubmissionError('QUOTE_REQUIRED')
        const pending = await tx.payment.findMany({
          where: { bookingId, kind: 'BOOKING', status: 'PENDING_CONFIRMATION' },
          select: { amount: true },
        })
        available = subtractMoney(
          subtractMoney(booking.totalPrice, booking.amountPaid),
          sumMoney(pending.map((item) => item.amount)),
        )
      } else {
        if (booking.status !== 'CANCELLED_WITH_FEE' || booking.cancellationWaived) {
          throw new PaymentSubmissionError('NO_FEE_DUE')
        }
        const paid = await tx.payment.findMany({
          where: { bookingId, kind: 'CANCELLATION_FEE', status: { in: ['PENDING_CONFIRMATION', 'CONFIRMED'] } },
          select: { amount: true },
        })
        available = subtractMoney(booking.cancellationFee || 0, sumMoney(paid.map((item) => item.amount)))
      }
      if (moneyExceeds(amount, available)) throw new PaymentSubmissionError('BALANCE_EXCEEDED', available)

      const created = await tx.payment.create({
        data: { bookingId, amount, method, referenceNumber, proofImageUrl, kind },
      })
      const admins = await tx.user.findMany({ where: { role: 'MASTER_ADMIN', isActive: true }, select: { id: true } })
      for (const admin of admins) {
        await tx.notification.create({
          data: {
            userId: admin.id,
            type: 'PAYMENT_RECEIVED',
            title: 'Payment awaiting confirmation',
            message: `${user.firstName} ${user.lastName} submitted PHP ${formatPeso(amount)} (${referenceNumber}).`,
            referenceId: created.id,
            referenceType: 'payment',
          },
        })
      }
      return created
    })
    return NextResponse.json({ payment }, { status: 201 })
  } catch (error) {
    await removeUploads(uploadedFiles)
    if (error instanceof PaymentSubmissionError) {
      if (error.code === 'NOT_FOUND') return jsonError('Booking not found', 404)
      if (error.code === 'ACCESS_DENIED') return jsonError('Access denied', 403)
      if (error.code === 'NOT_APPROVED') return jsonError('Payments are accepted only for approved bookings', 400)
      if (error.code === 'QUOTE_REQUIRED') return jsonError('Mr. E has not set the agreed total yet', 400)
      if (error.code === 'NO_FEE_DUE') return jsonError('No cancellation compensation is due', 400)
      return jsonError(`Amount exceeds the available balance of PHP ${formatPeso(Math.max(0, error.available))}`, 400)
    }
    return serverError(error, 'Failed to record payment')
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    if (user.role === 'SUB_ADMIN') return jsonError('Sub admins cannot access payments', 403)
    const parsed = paymentQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams))
    if (!parsed.success) return jsonError('Invalid payment filter', 400)
    const { status } = parsed.data
    const payments = await prisma.payment.findMany({
      where: {
        ...(user.role === 'CLIENT' ? { booking: { clientId: user.id } } : {}),
        ...(status && status !== 'ALL' ? { status } : {}),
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
