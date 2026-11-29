import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { parseTimeline } from '@/lib/bookings'
import { getSettings } from '@/lib/settings'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireMasterAdmin()
    const { id } = await params
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: { booking: { include: { package: true, client: true } } },
    })
    if (!payment) return jsonError('Payment not found', 404)
    if (payment.status !== 'PENDING_CONFIRMATION') return jsonError('Only pending payments can be confirmed', 400)

    const settings = await getSettings()
    const result = await prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({ where: { id }, data: { status: 'CONFIRMED' } })
      const confirmed = await tx.payment.aggregate({
        where: { bookingId: payment.bookingId, kind: payment.kind, status: 'CONFIRMED' },
        _sum: { amount: true },
      })
      const newAmountPaid = confirmed._sum.amount || 0
      let remainingBalance = 0
      let timeline = parseTimeline(payment.booking.statusTimeline)

      if (payment.kind === 'BOOKING') {
        if (payment.booking.totalPrice === null) throw new Error('QUOTE_REQUIRED')
        const freshTotal = await tx.payment.aggregate({
          where: { bookingId: payment.bookingId, kind: 'BOOKING', status: 'CONFIRMED' },
          _sum: { amount: true },
        })
        if ((freshTotal._sum.amount || 0) > payment.booking.totalPrice!) throw new Error('OVERPAYMENT')
        remainingBalance = payment.booking.totalPrice! - newAmountPaid
        const required = payment.booking.downPaymentAmount ?? payment.booking.totalPrice! * settings.downPaymentPercentage / 100
        if (newAmountPaid >= required && !timeline.downPaymentConfirmed) timeline.downPaymentConfirmed = new Date().toISOString()
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { amountPaid: newAmountPaid, remainingBalance, statusTimeline: JSON.stringify(timeline) },
        })
      } else {
        remainingBalance = Math.max(0, (payment.booking.cancellationFee || 0) - newAmountPaid)
      }

      const year = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Manila', year: 'numeric' }).format(new Date())
      const prefix = `EG-${year}-`
      const lastReceipt = await tx.receipt.findFirst({ where: { receiptNumber: { startsWith: prefix } }, orderBy: { receiptNumber: 'desc' } })
      const sequence = lastReceipt ? Number(lastReceipt.receiptNumber.slice(-4)) + 1 : 1
      const receipt = await tx.receipt.create({
        data: {
          paymentId: id,
          bookingId: payment.bookingId,
          receiptNumber: `${prefix}${String(sequence).padStart(4, '0')}`,
          amount: payment.amount,
          remainingBalance,
          issuedBy: user.id,
        },
      })
      await tx.notification.create({
        data: {
          userId: payment.booking.clientId,
          type: 'PAYMENT_CONFIRMED',
          title: 'Payment confirmed — receipt ready',
          message: `PHP ${payment.amount.toLocaleString()} confirmed. Remaining balance: PHP ${remainingBalance.toLocaleString()}. Receipt ${receipt.receiptNumber} is ready.`,
          referenceId: receipt.id,
          referenceType: 'receipt',
        },
      })
      await tx.bookingChangeLog.create({
        data: {
          bookingId: payment.bookingId,
          userId: user.id,
          fieldName: payment.kind === 'BOOKING' ? 'amountPaid' : 'cancellationFeePayment',
          oldValue: String(payment.booking.amountPaid),
          newValue: String(newAmountPaid),
          changeDescription: `${payment.kind === 'BOOKING' ? 'Payment' : 'Cancellation compensation'} of PHP ${payment.amount.toLocaleString()} confirmed; receipt ${receipt.receiptNumber}`,
        },
      })
      return { payment: updatedPayment, receipt, newAmountPaid, remainingBalance }
    })
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof Error && error.message === 'QUOTE_REQUIRED') return jsonError('Set the agreed total before confirming payment', 400)
    if (error instanceof Error && error.message === 'OVERPAYMENT') return jsonError('Confirming this payment would exceed the agreed total', 409)
    return serverError(error, 'Failed to confirm payment')
  }
}
