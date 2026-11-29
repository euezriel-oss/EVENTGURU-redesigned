import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { sendEmail } from '@/lib/email'

const TYPES = ['UPCOMING_EVENT', 'REMINDER', 'UPDATE']

export async function GET() {
  try {
    const user = await requireAuth()
    if (user.role === 'CLIENT') return jsonError('Access denied', 403)
    const messages = await prisma.subAdminNotification.findMany({
      where: user.role === 'SUB_ADMIN' ? { receiverId: user.id } : {},
      include: {
        sender: { select: { firstName: true, lastName: true } },
        receiver: { select: { id: true, firstName: true, lastName: true, email: true } },
        event: { select: { id: true, eventDate: true, venue: true, preferredTheme: true, expectedGuestCount: true } },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ messages })
  } catch (error) {
    return serverError(error, 'Failed to load sub admin messages')
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireMasterAdmin()
    const { receiverId, title, message, type, eventId } = await request.json()
    if (!String(title || '').trim() || !String(message || '').trim() || !TYPES.includes(type)) {
      return jsonError('Title, message, and a valid type are required', 400)
    }
    const recipients = await prisma.user.findMany({
      where: { role: 'SUB_ADMIN', isActive: true, ...(receiverId === 'ALL' ? {} : { id: String(receiverId || '') }) },
      select: { id: true, email: true, firstName: true, lastName: true },
    })
    if (!recipients.length) return jsonError('No active sub admin recipient found', 404)
    if (eventId) {
      const event = await prisma.booking.findFirst({ where: { id: eventId, status: { in: ['APPROVED', 'COMPLETED'] } }, select: { id: true } })
      if (!event) return jsonError('The attached event is not available to sub admins', 400)
    }

    const sent = []
    for (const recipient of recipients) {
      const record = await prisma.subAdminNotification.create({
        data: { senderId: user.id, receiverId: recipient.id, title: String(title).trim(), message: String(message).trim(), type, eventId: eventId || null },
      })
      const emailSent = await sendEmail({
        to: recipient.email,
        subject: `[eventguru] ${String(title).trim()}`,
        body: `Hello ${recipient.firstName},\n\n${String(message).trim()}\n\nType: ${type.replace('_', ' ')}${eventId ? `\nEvent ID: ${eventId}` : ''}\n\nLog in to the eventguru sub admin portal to view details.`,
      })
      const updated = await prisma.subAdminNotification.update({ where: { id: record.id }, data: { emailSent } })
      sent.push(updated)
    }
    return NextResponse.json({ messages: sent }, { status: 201 })
  } catch (error) {
    return serverError(error, 'Failed to send sub admin notification')
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth()
    if (user.role !== 'SUB_ADMIN') return jsonError('Only sub admins can open this inbox', 403)
    const { id } = await request.json()
    await prisma.subAdminNotification.updateMany({
      where: { receiverId: user.id, ...(id ? { id: String(id) } : {}) },
      data: { isRead: true, openedAt: new Date() },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError(error, 'Failed to update sub admin inbox')
  }
}
