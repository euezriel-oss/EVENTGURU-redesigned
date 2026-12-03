import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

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
      // Get tasks for a specific booking
      const tasks = await prisma.preparationTask.findMany({
        where: { bookingId },
        orderBy: { dueDate: 'asc' },
      })
      return NextResponse.json({ tasks })
    }

    // Get all bookings with their preparation tasks
    const bookings = await prisma.booking.findMany({
      where: {
        status: { in: ['APPROVED', 'COMPLETED'] },
      },
      include: {
        client: {
          select: { firstName: true, lastName: true, phone: true },
        },
        package: { select: { name: true } },
        preparationTasks: {
          orderBy: { dueDate: 'asc' },
        },
      },
      orderBy: { eventDate: 'asc' },
    })

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Preparation tasks error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch preparation tasks' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const body = await request.json()
    const { bookingId, task, assignedPerson, dueDate } = body

    if (!bookingId || !task) {
      return NextResponse.json(
        { error: 'Booking ID and task are required' },
        { status: 400 }
      )
    }

    const newTask = await prisma.preparationTask.create({
      data: {
        bookingId,
        task,
        assignedPerson: assignedPerson || null,
        dueDate: dueDate || null,
      },
    })

    return NextResponse.json({ task: newTask })
  } catch (error) {
    console.error('Create preparation task error:', error)
    return NextResponse.json(
      { error: 'Failed to create preparation task' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const body = await request.json()
    const { taskId, isDone, task, assignedPerson, dueDate } = body

    if (!taskId) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      )
    }

    const updatedTask = await prisma.preparationTask.update({
      where: { id: taskId },
      data: {
        isDone: isDone !== undefined ? isDone : undefined,
        task: task || undefined,
        assignedPerson: assignedPerson !== undefined ? assignedPerson : undefined,
        dueDate: dueDate !== undefined ? dueDate : undefined,
      },
    })

    return NextResponse.json({ task: updatedTask })
  } catch (error) {
    console.error('Update preparation task error:', error)
    return NextResponse.json(
      { error: 'Failed to update preparation task' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSession()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (user.role !== 'MASTER_ADMIN') {
      return NextResponse.json({ error: 'Master Admin access required' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const taskId = searchParams.get('taskId')

    if (!taskId) {
      return NextResponse.json(
        { error: 'Task ID is required' },
        { status: 400 }
      )
    }

    await prisma.preparationTask.delete({
      where: { id: taskId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete preparation task error:', error)
    return NextResponse.json(
      { error: 'Failed to delete preparation task' },
      { status: 500 }
    )
  }
}