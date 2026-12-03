import { NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { parseTimeline } from '@/lib/bookings'
import { getSettings } from '@/lib/settings'
import { formatPeso, moneyAtLeast, moneyExceeds, percentageOf, subtractMoney, sumMoney } from '@/lib/money'

class PaymentConfirmationError extends Error {
  constructor(public code: 'PAYMENT_STATE' | 'QUOTE_REQUIRED' | 'OVERPAYMENT' | 'RECEIPT_CONFLICT') {
    super(code)
  }
}

function isUniqueConstraint(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}

async function createReceipt(
  tx: Prisma.TransactionClient,
  data: Omit<Prisma.ReceiptUncheckedCreateInput, 'receiptNumber'>,
) {
  const year = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Manila', year: 'numeric' }).format(new Date())
  const prefix = `EG-${year}-`
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const lastReceipt = await tx.receipt.findFirst({
      where: { receiptNumber: { startsWith: prefix } },
      orderBy: { receiptNumber: 'desc' },
      select: { receiptNumber: true },
    })
    const sequence = lastReceipt ? Number(lastReceipt.receiptNumber.slice(-4)) + 1 : 1
    try {
      return await tx.receipt.create({
        data: { ...data, receiptNumber: `${prefix}${String(sequence).padStart(4, '0')}` },
      })
    } catch (error) {
      if (!isUniqueConstraint(error)) throw error
    }
  }
  throw new PaymentConfirmationError('RECEIPT_CONFLICT')
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireMasterAdmin()
    const { id } = await params
    const payment = await prisma.payment.findUnique({ where: { id }, select: { status: true } })
    if (!payment) return jsonError('Payment not found', 404)
    if (payment.status !== 'PENDING_CONFIRMATION') return jsonError('Payment was already processed', 409)

    const settings = await getSettings()
    const result = await prisma.$transaction(async (tx) => {
      // Claim the pending payment before calculating totals or issuing its receipt.
      const claimed = await tx.payment.updateMany({
        where: { id, status: 'PENDING_CONFIRMATION' },
        data: { status: 'CONFIRMED' },
      })
      if (claimed.count !== 1) throw new PaymentConfirmationError('PAYMENT_STATE')

      const updatedPayment = await tx.payment.findUniqueOrThrow({
        where: { id },
        include: { booking: { include: { package: true, client: true } } },
      })
      const confirmed = await tx.payment.findMany({
        where: { bookingId: updatedPayment.bookingId, kind: updatedPayment.kind, status: 'CONFIRMED' },
        select: { amount: true },
      })
      const newAmountPaid = sumMoney(confirmed.map((item) => item.amount))
      let remainingBalance = 0
      const timeline = parseTimeline(updatedPayment.booking.statusTimeline)

      if (updatedPayment.kind === 'BOOKING') {
        const totalPrice = updatedPayment.booking.totalPrice
        if (totalPrice === null) throw new PaymentConfirmationError('QUOTE_REQUIRED')
        if (moneyExceeds(newAmountPaid, totalPrice)) throw new PaymentConfirmationError('OVERPAYMENT')
        remainingBalance = subtractMoney(totalPrice, newAmountPaid)
        const required = updatedPayment.booking.downPaymentAmount ?? percentageOf(totalPrice, settings.downPaymentPercentage)
        if (moneyAtLeast(newAmountPaid, required) && !timeline.downPaymentConfirmed) {
          timeline.downPaymentConfirmed = new Date().toISOString()
        }
        await tx.booking.update({
          where: { id: updatedPayment.bookingId },
          data: { amountPaid: newAmountPaid, remainingBalance, statusTimeline: JSON.stringify(timeline) },
        })
      } else {
        remainingBalance = Math.max(0, subtractMoney(updatedPayment.booking.cancellationFee || 0, newAmountPaid))
      }

      const receipt = await createReceipt(tx, {
        paymentId: id,
        bookingId: updatedPayment.bookingId,
        amount: updatedPayment.amount,
        remainingBalance,
        issuedBy: user.id,
      })
      await tx.notification.create({
        data: {
          userId: updatedPayment.booking.clientId,
          type: 'PAYMENT_CONFIRMED',
          title: 'Payment confirmed — receipt ready',
          message: `PHP ${formatPeso(updatedPayment.amount)} confirmed. Remaining balance: PHP ${formatPeso(remainingBalance)}. Receipt ${receipt.receiptNumber} is ready.`,
          referenceId: receipt.id,
          referenceType: 'receipt',
        },
      })
      await tx.bookingChangeLog.create({
        data: {
          bookingId: updatedPayment.bookingId,
          userId: user.id,
          fieldName: updatedPayment.kind === 'BOOKING' ? 'amountPaid' : 'cancellationFeePayment',
          oldValue: String(updatedPayment.booking.amountPaid),
          newValue: String(newAmountPaid),
          changeDescription: `${updatedPayment.kind === 'BOOKING' ? 'Payment' : 'Cancellation compensation'} of PHP ${formatPeso(updatedPayment.amount)} confirmed; receipt ${receipt.receiptNumber}`,
        },
      })
      return { payment: updatedPayment, receipt, newAmountPaid, remainingBalance }
    })
    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof PaymentConfirmationError) {
      if (error.code === 'QUOTE_REQUIRED') return jsonError('Set the agreed total before confirming payment', 400)
      if (error.code === 'OVERPAYMENT') return jsonError('Confirming this payment would exceed the agreed total', 409)
      if (error.code === 'PAYMENT_STATE') return jsonError('Payment was already processed', 409)
      return jsonError('Receipt number conflict; please retry confirmation', 409)
    }
    return serverError(error, 'Failed to confirm payment')
  }
}
