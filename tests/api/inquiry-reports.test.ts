import { beforeEach, describe, expect, it } from 'vitest'
import { POST as createThread, GET as listThreads } from '@/app/api/chat/route'
import { GET as reports } from '@/app/api/reports/route'
import { buildScheduleBreakdowns, manilaMondayWeek } from '@/lib/reports'
import { actAs, createBooking, createUser, prisma, request, resetDatabase } from '../api-helpers'

describe('pre-booking inquiry threads', () => {
  let owner: Awaited<ReturnType<typeof createUser>>

  beforeEach(async () => {
    await resetDatabase()
    owner = await createUser('MASTER_ADMIN')
  })

  it('reuses one inquiry thread per client, including concurrent opens', async () => {
    const client = await createUser('CLIENT')
    actAs(client)
    const first = await createThread(request('/api/chat', 'POST', {}))
    expect(first.status).toBe(201)
    const [concurrentA, concurrentB] = await Promise.all([
      createThread(request('/api/chat', 'POST', {})),
      createThread(request('/api/chat', 'POST', {})),
    ])
    const [a, b] = await Promise.all([concurrentA.json(), concurrentB.json()])
    const firstData = await first.json()
    expect(a.thread.id).toBe(firstData.thread.id)
    expect(b.thread.id).toBe(firstData.thread.id)
    expect(await prisma.chatThread.count({ where: { clientId: client.id, type: 'INQUIRY' } })).toBe(1)

    const second = await createThread(request('/api/chat', 'POST', {}))
    expect((await second.json()).thread.id).toBe(firstData.thread.id)
    expect(firstData.thread.type).toBe('INQUIRY')
  })

  it('keeps booking threads and client inquiry threads separate', async () => {
    const clientA = await createUser('CLIENT')
    const clientB = await createUser('CLIENT')
    actAs(clientA)
    await createThread(request('/api/chat', 'POST', {}))
    const booking = await createBooking(clientB.id, { status: 'PENDING' })
    actAs(clientB)
    await createThread(request('/api/chat', 'POST', { bookingId: booking.id }))

    expect(await prisma.chatThread.count({ where: { type: 'INQUIRY' } })).toBe(1)
    expect(await prisma.chatThread.count({ where: { type: 'BOOKING' } })).toBe(1)

    actAs(owner)
    const inbox = await listThreads()
    expect(inbox.status).toBe(200)
    const { threads } = await inbox.json()
    expect(threads).toHaveLength(2)
    const inquiry = threads.find((thread: { type?: string }) => thread.type === 'INQUIRY')
    expect(inquiry.client.id).toBe(clientA.id)
    expect(threads.every((thread: { type?: string }) => ['BOOKING', 'INQUIRY'].includes(thread.type || ''))).toBe(true)
  })
})

describe('owner reports', () => {
  let owner: Awaited<ReturnType<typeof createUser>>

  beforeEach(async () => {
    await resetDatabase()
    owner = await createUser('MASTER_ADMIN')
  })

  it('groups events into Monday-start Asia/Manila weeks', async () => {
    expect(manilaMondayWeek('2027-01-03')).toMatchObject({ startDate: '2026-12-28', endDate: '2027-01-03' })
    expect(manilaMondayWeek('2027-01-04')).toMatchObject({ startDate: '2027-01-04', endDate: '2027-01-10' })
  })

  it('reports weekly and monthly totals with nullable agreed totals as null, not zero', async () => {
    const client = await createUser('CLIENT')
    await createBooking(client.id, { status: 'APPROVED', eventDate: '2027-01-03', totalPrice: null, remainingBalance: null })
    await createBooking(client.id, { status: 'APPROVED', eventDate: '2027-01-04', totalPrice: 0, remainingBalance: 0 })

    actAs(owner)
    const allResponse = await reports(request('/api/reports?type=schedule&from=2027-01-01&to=2027-01-31'))
    expect(allResponse.status).toBe(200)
    const allData = await allResponse.json()
    expect(allData.summary.weeklyBreakdown).toHaveLength(2)
    expect(allData.summary.weeklyBreakdown[0]).toMatchObject({ count: 1, revenue: null })
    expect(allData.summary.weeklyBreakdown[1]).toMatchObject({ count: 1, revenue: 0 })
    expect(allData.summary.monthlyBreakdown).toHaveLength(1)
    expect(allData.summary.monthlyBreakdown[0]).toMatchObject({ count: 2, revenue: null })
    expect(allData.summary.totalScheduledRevenue).toBeNull()

    const filteredResponse = await reports(request('/api/reports?type=schedule&from=2027-01-04&to=2027-01-04'))
    const filteredData = await filteredResponse.json()
    expect(filteredData.summary.weeklyBreakdown).toHaveLength(1)
    expect(filteredData.summary.weeklyBreakdown[0].revenue).toBe(0)
    expect(filteredData.summary.monthlyBreakdown[0].count).toBe(1)

    const bookingsResponse = await reports(request('/api/reports?type=bookings&from=2027-01-01&to=2027-01-31'))
    const bookingsData = await bookingsResponse.json()
    expect(bookingsData.summary.totalOutstanding).toBeNull()
    expect(bookingsData.data.every((item: { totalPrice: number | null }) => item.totalPrice === null || item.totalPrice === 0)).toBe(true)
  })

  it('keeps helper aggregation correct for mixed null and zero totals', async () => {
    const breakdowns = buildScheduleBreakdowns([
      { eventDate: '2027-02-01', totalPrice: 5000 },
      { eventDate: '2027-02-02', totalPrice: null },
      { eventDate: '2027-02-08', totalPrice: 0 },
    ])
    expect(breakdowns.weeklyBreakdown).toHaveLength(2)
    expect(breakdowns.weeklyBreakdown[0]).toMatchObject({ count: 2, revenue: null })
    expect(breakdowns.weeklyBreakdown[1]).toMatchObject({ count: 1, revenue: 0 })
    expect(breakdowns.monthlyBreakdown).toHaveLength(1)
    expect(breakdowns.monthlyBreakdown[0].revenue).toBeNull()
  })
})
