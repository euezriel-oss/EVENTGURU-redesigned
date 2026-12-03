import { sumMoney } from './money'

export interface ScheduleBreakdown {
  period: string
  startDate: string
  endDate: string
  count: number
  revenue: number | null
}

function parseCalendarDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) throw new Error('Invalid event date')
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error('Invalid event date')
  }
  return date
}

function calendarString(date: Date) {
  return date.toISOString().slice(0, 10)
}

function formatManilaDate(value: string) {
  return new Intl.DateTimeFormat('en-PH', {
    timeZone: 'Asia/Manila',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${value}T12:00:00+08:00`))
}

/** Event dates are Manila calendar dates, not server-local timestamps. */
export function manilaMondayWeek(eventDate: string) {
  const date = parseCalendarDate(eventDate)
  const day = date.getUTCDay()
  const daysSinceMonday = day === 0 ? 6 : day - 1
  const monday = new Date(date)
  monday.setUTCDate(date.getUTCDate() - daysSinceMonday)
  const sunday = new Date(monday)
  sunday.setUTCDate(monday.getUTCDate() + 6)
  const startDate = calendarString(monday)
  const endDate = calendarString(sunday)
  return {
    startDate,
    endDate,
    period: `${formatManilaDate(startDate)} – ${formatManilaDate(endDate)}`,
  }
}


export function sumNullable(values: Array<number | null>) {
  if (values.some((value) => value === null)) return null
  return sumMoney(values)
}

export function buildScheduleBreakdowns(bookings: Array<{ eventDate: string; totalPrice: number | null }>) {
  const weekly = new Map<string, ScheduleBreakdown>()
  const monthly = new Map<string, ScheduleBreakdown>()

  for (const booking of bookings) {
    const week = manilaMondayWeek(booking.eventDate)
    const monthKey = booking.eventDate.slice(0, 7)
    const monthStart = `${monthKey}-01`
    const monthEndDate = parseCalendarDate(monthStart)
    monthEndDate.setUTCMonth(monthEndDate.getUTCMonth() + 1)
    monthEndDate.setUTCDate(0)
    const monthEnd = calendarString(monthEndDate)
    const month = {
      startDate: monthStart,
      endDate: monthEnd,
      period: new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        month: 'long',
        year: 'numeric',
      }).format(new Date(`${monthStart}T12:00:00+08:00`)),
    }

    for (const [map, key, period] of [
      [weekly, week.startDate, week],
      [monthly, monthKey, month],
    ] as const) {
      const current = map.get(key) || { ...period, count: 0, revenue: 0 }
      current.count += 1
      current.revenue = current.revenue === null || booking.totalPrice === null
        ? null
        : sumMoney([current.revenue, booking.totalPrice])
      map.set(key, current)
    }
  }

  return {
    weeklyBreakdown: Array.from(weekly.values()).sort((a, b) => a.startDate.localeCompare(b.startDate)),
    monthlyBreakdown: Array.from(monthly.values()).sort((a, b) => a.startDate.localeCompare(b.startDate)),
  }
}
