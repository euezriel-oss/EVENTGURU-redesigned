import { NextResponse } from 'next/server'
import { EventType } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getSession, requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getSettings } from '@/lib/settings'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const [pkg, settings, user] = await Promise.all([prisma.eventPackage.findFirst({ where: { id, isActive: true } }), getSettings(), getSession()])
    if (!pkg) return jsonError('Package not found', 404)
    const showPrices = settings.showPackagePrices || user?.role === 'MASTER_ADMIN'
    return NextResponse.json({ package: { ...pkg, basePrice: showPrices ? pkg.basePrice : null }, showPrices })
  } catch (error) { return serverError(error, 'Failed to fetch package') }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireMasterAdmin()
    const { id } = await params
    const body = await request.json()
    const data: Record<string, unknown> = {}
    if (body.name !== undefined) data.name = String(body.name).trim()
    if (body.eventType !== undefined) {
      const eventType = String(body.eventType).trim().toUpperCase()
      if (!Object.values(EventType).includes(eventType as EventType)) return jsonError('Event type must be CIVIL, CHURCH, or OTHER')
      data.eventType = eventType
    }
    if (body.basePrice !== undefined) {
      const price = body.basePrice === null || body.basePrice === '' ? null : Number(body.basePrice)
      if (price !== null && (!Number.isFinite(price) || price < 0)) return jsonError('Price cannot be negative')
      data.basePrice = price
    }
    if (body.baseGuestCount !== undefined) {
      const guests = Number(body.baseGuestCount)
      if (!Number.isInteger(guests) || guests < 1) return jsonError('Guest count must be positive')
      data.baseGuestCount = guests
    }
    if (body.inclusions !== undefined) data.inclusions = typeof body.inclusions === 'string' ? body.inclusions : JSON.stringify(body.inclusions)
    if (body.isPlaceholder !== undefined) data.isPlaceholder = Boolean(body.isPlaceholder)
    if (body.isActive !== undefined) data.isActive = Boolean(body.isActive)
    return NextResponse.json({ package: await prisma.eventPackage.update({ where: { id }, data }) })
  } catch (error) { return serverError(error, 'Failed to update package') }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireMasterAdmin()
    const { id } = await params
    const pkg = await prisma.eventPackage.update({ where: { id }, data: { isActive: false } })
    return NextResponse.json({ package: pkg })
  } catch (error) { return serverError(error, 'Failed to deactivate package') }
}
