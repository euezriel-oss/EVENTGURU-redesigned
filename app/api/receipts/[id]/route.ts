import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getSettings } from '@/lib/settings'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    if (user.role === 'SUB_ADMIN') return jsonError('Sub admins cannot access receipts', 403)
    const { id } = await params
    const receipt = await prisma.receipt.findUnique({
      where: { id },
      include: {
        payment: true,
        booking: { include: { client: { select: { id: true, firstName: true, lastName: true, email: true } }, package: true } },
      },
    })
    if (!receipt) return jsonError('Receipt not found', 404)
    if (user.role === 'CLIENT' && receipt.booking.clientId !== user.id) return jsonError('Access denied', 403)
    const settings = await getSettings()
    const visibleReceipt = user.role === 'MASTER_ADMIN' || settings.showPackagePrices || !receipt.booking.package ? receipt : { ...receipt, booking: { ...receipt.booking, package: { ...receipt.booking.package, basePrice: null } } }
    return NextResponse.json({ receipt: visibleReceipt })
  } catch (error) {
    return serverError(error, 'Failed to load receipt')
  }
}
