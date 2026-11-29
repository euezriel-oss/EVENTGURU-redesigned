import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession, requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getSettings } from '@/lib/settings'

export async function GET() {
  try {
    const [addOns, settings, user] = await Promise.all([prisma.addOn.findMany({ orderBy: { name: 'asc' } }), getSettings(), getSession()])
    const showPrices = settings.showPackagePrices || user?.role === 'MASTER_ADMIN'
    return NextResponse.json({ addOns: addOns.map((addOn) => ({ ...addOn, price: showPrices ? addOn.price : null })), showPrices })
  } catch (error) { return serverError(error, 'Failed to fetch add-ons') }
}

export async function POST(request: Request) {
  try {
    await requireMasterAdmin()
    const { name, description, price, unit, isPlaceholder } = await request.json()
    const value = price === null || price === '' || price === undefined ? null : Number(price)
    if (!String(name || '').trim()) return jsonError('Add-on name is required')
    if (value !== null && (!Number.isFinite(value) || value < 0)) return jsonError('Price cannot be negative')
    const addOn = await prisma.addOn.create({ data: { name: String(name).trim(), description: String(description || '').trim() || null, price: value, unit: String(unit || 'per event'), isPlaceholder: Boolean(isPlaceholder) } })
    return NextResponse.json({ addOn }, { status: 201 })
  } catch (error) { return serverError(error, 'Failed to create add-on') }
}
