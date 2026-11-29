import { NextResponse } from 'next/server'
import { EventType } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getSession, requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getSettings } from '@/lib/settings'

export async function GET() {
  try {
    const [packages, settings, user] = await Promise.all([prisma.eventPackage.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }), getSettings(), getSession()])
    const showPrices = settings.showPackagePrices || user?.role === 'MASTER_ADMIN'
    return NextResponse.json({ packages: packages.map((pkg) => ({ ...pkg, basePrice: showPrices ? pkg.basePrice : null })), showPrices })
  } catch (error) { return serverError(error, 'Failed to fetch packages') }
}

export async function POST(request: Request) {
  try {
    await requireMasterAdmin()
    const { name, eventType, basePrice, baseGuestCount, inclusions, isPlaceholder } = await request.json()
    const price = basePrice === null || basePrice === '' || basePrice === undefined ? null : Number(basePrice)
    const guests = Number(baseGuestCount || 100)
    const normalizedEventType = String(eventType || '').trim().toUpperCase()
    if (!String(name || '').trim() || !inclusions) return jsonError('Name and inclusions are required')
    if (!Object.values(EventType).includes(normalizedEventType as EventType)) return jsonError('Event type must be CIVIL, CHURCH, or OTHER')
    if (price !== null && (!Number.isFinite(price) || price < 0) || !Number.isInteger(guests) || guests < 1) return jsonError('Enter a valid price and guest count')
    const pkg = await prisma.eventPackage.create({ data: { name: String(name).trim(), eventType: normalizedEventType as EventType, basePrice: price, baseGuestCount: guests, inclusions: typeof inclusions === 'string' ? inclusions : JSON.stringify(inclusions), isPlaceholder: Boolean(isPlaceholder) } })
    return NextResponse.json({ package: pkg }, { status: 201 })
  } catch (error) { return serverError(error, 'Failed to create package') }
}
