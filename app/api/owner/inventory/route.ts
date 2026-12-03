import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

// GET /api/owner/inventory - Get all inventory items and booking expenses
export async function GET(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const bookingId = searchParams.get('bookingId')

    if (bookingId) {
      // Get expenses for a specific booking
      const expenses = await prisma.bookingExpense.findMany({
        where: { bookingId },
        orderBy: { createdAt: 'desc' },
      })
      return NextResponse.json({ expenses })
    }

    // Get all inventory items
    const inventoryItems = await prisma.inventoryItem.findMany({
      orderBy: { name: 'asc' },
    })

    // Get all bookings with their expenses
    const bookings = await prisma.booking.findMany({
      where: {
        status: { in: ['APPROVED', 'COMPLETED'] },
      },
      include: {
        client: {
          select: { firstName: true, lastName: true },
        },
        package: { select: { name: true } },
        expenses: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { eventDate: 'asc' },
    })

    return NextResponse.json({ inventoryItems, bookings })
  } catch (error) {
    console.error('Inventory/Expenses error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch inventory and expenses' },
      { status: 500 }
    )
  }
}

// POST /api/owner/inventory - Create inventory item or booking expense
export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const body = await request.json()
    const { type, ...data } = body // type: 'inventory' or 'expense'

    if (type === 'inventory') {
      const { name, quantityAvailable } = data
      if (!name || quantityAvailable === undefined) {
        return NextResponse.json(
          { error: 'Name and quantity are required' },
          { status: 400 }
        )
      }

      const item = await prisma.inventoryItem.create({
        data: {
          name,
          quantityAvailable,
          quantityReserved: 0,
        },
      })
      return NextResponse.json({ item })
    }

    if (type === 'expense') {
      const { bookingId, description, amount } = data
      if (!bookingId || !description || amount === undefined) {
        return NextResponse.json(
          { error: 'Booking ID, description, and amount are required' },
          { status: 400 }
        )
      }

      const expense = await prisma.bookingExpense.create({
        data: {
          bookingId,
          description,
          amount,
        },
      })
      return NextResponse.json({ expense })
    }

    return NextResponse.json(
      { error: 'Invalid type. Use "inventory" or "expense"' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Create inventory/expense error:', error)
    return NextResponse.json(
      { error: 'Failed to create item/expense' },
      { status: 500 }
    )
  }
}

// PATCH /api/owner/inventory - Update inventory item or booking expense
export async function PATCH(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const body = await request.json()
    const { type, id, ...data } = body

    if (type === 'inventory') {
      const { name, quantityAvailable, quantityReserved } = data
      const item = await prisma.inventoryItem.update({
        where: { id },
        data: {
          name: name || undefined,
          quantityAvailable: quantityAvailable !== undefined ? quantityAvailable : undefined,
          quantityReserved: quantityReserved !== undefined ? quantityReserved : undefined,
        },
      })
      return NextResponse.json({ item })
    }

    if (type === 'expense') {
      const { description, amount } = data
      const expense = await prisma.bookingExpense.update({
        where: { id },
        data: {
          description: description || undefined,
          amount: amount !== undefined ? amount : undefined,
        },
      })
      return NextResponse.json({ expense })
    }

    return NextResponse.json(
      { error: 'Invalid type. Use "inventory" or "expense"' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Update inventory/expense error:', error)
    return NextResponse.json(
      { error: 'Failed to update item/expense' },
      { status: 500 }
    )
  }
}

// DELETE /api/owner/inventory - Delete inventory item or booking expense
export async function DELETE(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const id = searchParams.get('id')

    if (!type || !id) {
      return NextResponse.json(
        { error: 'Type and ID are required' },
        { status: 400 }
      )
    }

    if (type === 'inventory') {
      await prisma.inventoryItem.delete({ where: { id } })
    } else if (type === 'expense') {
      await prisma.bookingExpense.delete({ where: { id } })
    } else {
      return NextResponse.json(
        { error: 'Invalid type. Use "inventory" or "expense"' },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete inventory/expense error:', error)
    return NextResponse.json(
      { error: 'Failed to delete item/expense' },
      { status: 500 }
    )
  }
}