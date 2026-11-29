import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

export async function GET() {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    if (user.role === 'SUB_ADMIN') {
      const messages = await prisma.subAdminNotification.findMany({
        where: { receiverId: user.id },
        include: { event: { select: { id: true, eventDate: true, venue: true, preferredTheme: true, expectedGuestCount: true } } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      })
      const notifications = messages.map((message) => ({
        id: message.id,
        type: 'SUB_ADMIN_ALERT',
        title: message.title,
        message: message.message,
        referenceId: message.eventId,
        referenceType: 'sub-admin-event',
        isRead: message.isRead,
        createdAt: message.createdAt,
        event: message.event,
      }))
      return NextResponse.json({ notifications, unreadCount: notifications.filter((item) => !item.isRead).length })
    }
    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 50 }),
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
    ])
    return NextResponse.json({ notifications, unreadCount })
  } catch (error) {
    return serverError(error, 'Failed to fetch notifications')
  }
}

export async function PATCH() {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    if (user.role === 'SUB_ADMIN') {
      await prisma.subAdminNotification.updateMany({
        where: { receiverId: user.id, isRead: false },
        data: { isRead: true, openedAt: new Date() },
      })
    } else {
      await prisma.notification.updateMany({ where: { userId: user.id, isRead: false }, data: { isRead: true } })
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError(error, 'Failed to mark notifications read')
  }
}
