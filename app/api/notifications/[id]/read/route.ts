import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    const { id } = await params
    if (user.role === 'SUB_ADMIN') {
      await prisma.subAdminNotification.updateMany({ where: { id, receiverId: user.id }, data: { isRead: true, openedAt: new Date() } })
    } else {
      await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { isRead: true } })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError(error, 'Failed to mark notification read')
  }
}
