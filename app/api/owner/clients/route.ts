import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { serverError } from '@/lib/api'

export async function GET(request: Request) {
  try {
    await requireMasterAdmin()
    const { searchParams } = new URL(request.url)
    const page = Math.max(1, Number(searchParams.get('page')) || 1)
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit')) || 10))
    const search = String(searchParams.get('search') || '').trim()
    const status = searchParams.get('status')
    const where = {
      role: 'CLIENT' as const,
      ...(search ? { OR: ['firstName', 'lastName', 'email', 'phone'].map((field) => ({ [field]: { contains: search } })) } : {}),
      ...(status === 'active' ? { isActive: true } : status === 'inactive' ? { isActive: false } : {}),
    }
    const [clients, total] = await Promise.all([
      prisma.user.findMany({ where, select: { id: true, firstName: true, lastName: true, email: true, phone: true, isActive: true, createdAt: true, _count: { select: { bookings: true } }, bookings: { select: { id: true, eventDate: true, status: true, package: { select: { name: true } } }, orderBy: { eventDate: 'desc' }, take: 5 } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      prisma.user.count({ where }),
    ])
    return NextResponse.json({ clients, total, totalPages: Math.ceil(total / limit) })
  } catch (error) { return serverError(error, 'Failed to fetch clients') }
}
