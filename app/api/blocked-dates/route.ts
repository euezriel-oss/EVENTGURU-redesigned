import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { isValidDateString, todayManila } from '@/lib/dates'

export async function GET() {
  try {
    await requireMasterAdmin()
    const dates = await prisma.blockedDate.findMany({ orderBy: { date: 'asc' } })
    return NextResponse.json({ dates })
  } catch (error) {
    return serverError(error, 'Failed to load blocked dates')
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireMasterAdmin()
    const { date, reason } = await request.json()
    if (!isValidDateString(date) || date < todayManila()) return jsonError('Choose a valid current or future date', 400)
    const approved = await prisma.booking.findFirst({ where: { eventDate: date, status: 'APPROVED' }, select: { id: true } })
    if (approved) return jsonError('An approved event already reserves this date', 409)
    const blocked = await prisma.blockedDate.upsert({
      where: { date },
      update: { reason: String(reason || '') || null },
      create: { date, reason: String(reason || '') || null },
    })
    return NextResponse.json({ date: blocked })
  } catch (error) {
    return serverError(error, 'Failed to block date')
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireMasterAdmin()
    const date = new URL(request.url).searchParams.get('date') || ''
    await prisma.blockedDate.deleteMany({ where: { date } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError(error, 'Failed to unblock date')
  }
}
