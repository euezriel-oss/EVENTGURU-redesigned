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
    if (payment.status !== 'PENDING_CONFIRMATION') return jsonError('Only pending payments can be rejected', 400)
    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.payment.update({ where: { id }, data: { status: 'REJECTED', rejectionReason: String(reason).trim() } })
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
    return serverError(error, 'Failed to reject payment')
  }
}
