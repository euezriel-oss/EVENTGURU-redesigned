import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'

// Count-only endpoint for the navbar's 5s poll: avoids serializing threads and
// message bodies (which can contain private client content) on every tick.
export async function GET() {
  try {
    const user = await requireAuth()
    if (user.role === 'SUB_ADMIN') return jsonError('Sub admins cannot access chat', 403)
    const unreadTotal = await prisma.chatMessage.count({
      where: {
        senderId: { not: user.id },
        readAt: null,
        ...(user.role === 'CLIENT' ? { thread: { clientId: user.id } } : {}),
      },
    })
    return NextResponse.json({ unreadTotal })
  } catch (error) {
    return serverError(error, 'Failed to load unread chat count')
  }
}
