import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function GET() {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    if (user.role === 'SUB_ADMIN') return jsonError('Sub admins cannot access receipts', 403)
    const receipts = await prisma.receipt.findMany({
      where: user.role === 'CLIENT' ? { booking: { clientId: user.id } } : {},
      include: {
        payment: { select: { method: true, referenceNumber: true, kind: true } },
        booking: { include: { client: { select: { firstName: true, lastName: true, email: true } }, package: { select: { name: true } } } },
      },
      orderBy: { issuedAt: 'desc' },
    })
    return NextResponse.json({ receipts })
  } catch (error) {
    return serverError(error, 'Failed to load receipts')
  }
}
