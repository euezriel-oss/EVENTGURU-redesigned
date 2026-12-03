import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireMasterAdmin()
    const { id } = await params
    const { reason } = await request.json()
    if (!String(reason || '').trim()) return jsonError('Rejection reason is required', 400)
    const payment = await prisma.payment.findUnique({ where: { id }, include: { booking: true } })
    if (!payment) return jsonError('Payment not found', 404)
    if (payment.status !== 'PENDING_CONFIRMATION') return jsonError('Payment was already processed', 409)
    const updated = await prisma.$transaction(async (tx) => {
      const claimed = await tx.payment.updateMany({
        where: { id, status: 'PENDING_CONFIRMATION' },
        data: { status: 'REJECTED', rejectionReason: String(reason).trim() },
      })
      if (claimed.count !== 1) throw new Error('STATE_CONFLICT')
      const result = await tx.payment.findUniqueOrThrow({ where: { id } })
      await tx.notification.create({
        data: {
          userId: payment.booking.clientId,
          type: 'PAYMENT_REJECTED',
          title: 'Payment needs attention',
          message: `Payment ${payment.referenceNumber} was not confirmed: ${String(reason).trim()}`,
          referenceId: payment.bookingId,
          referenceType: 'booking',
        },
      })
      return result
    })
    return NextResponse.json({ payment: updated })
  } catch (error) {
    if (error instanceof Error && error.message === 'STATE_CONFLICT') return jsonError('Payment was already processed', 409)
    return serverError(error, 'Failed to reject payment')
  }
}
