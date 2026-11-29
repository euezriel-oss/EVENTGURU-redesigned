'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'

interface Availability {
  today: string
  unavailableDates: string[]
  blockedDates: Array<{ date: string; reason?: string | null }>
  ownBookings: Array<{ id: string; eventDate: string; status: string }>
}

export function AvailabilityCalendar({ selectedDate, onSelect, onMonthChange, allowPast = false, selectUnavailable = false, className = '' }: { selectedDate?: string | null; onSelect?: (date: string) => void; onMonthChange?: (month: string) => void; allowPast?: boolean; selectUnavailable?: boolean; className?: string }) {
  const [month, setMonth] = useState(() => selectedDate?.slice(0, 7) || new Date().toISOString().slice(0, 7))
  const [data, setData] = useState<Availability | null>(null)
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true)
    try { const response = await fetch(`/api/availability?month=${month}`, { cache: 'no-store' }); if (response.ok) setData(await response.json()) }
    finally { setLoading(false) }
  }, [month])
  useEffect(() => { load() }, [load])
  useEffect(() => { onMonthChange?.(month) }, [month, onMonthChange])
  const move = (amount: number) => { const [year, mon] = month.split('-').map(Number); setMonth(new Date(Date.UTC(year, mon - 1 + amount, 1)).toISOString().slice(0, 7)) }
  const cells = useMemo(() => {
    const [year, mon] = month.split('-').map(Number)
    const count = new Date(Date.UTC(year, mon, 0)).getUTCDate()
    const first = new Date(Date.UTC(year, mon - 1, 1)).getUTCDay()
    return [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)] as Array<string | null>
  }, [month])
  const label = new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const unavailable = new Set(data?.unavailableDates || [])
  const blocked = new Map((data?.blockedDates || []).map((item) => [item.date, item.reason]))
  const own = new Map((data?.ownBookings || []).map((item) => [item.eventDate, item.status]))

  return <section className={`rounded-2xl border border-teal/10 bg-white p-4 shadow-soft sm:p-6 ${className}`} aria-label="Event date availability">
    <div className="mb-5 flex items-center justify-between gap-3"><div><h2 className="font-serif text-2xl font-bold">{label}</h2><p className="mt-1 text-xs text-text-secondary">One approved event per date. Pending requests remain open.</p></div><div className="flex gap-1"><button onClick={() => move(-1)} className="rounded-lg border border-teal/15 p-2 hover:bg-background" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button><button onClick={() => move(1)} className="rounded-lg border border-teal/15 p-2 hover:bg-background" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button></div></div>
    <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-text-secondary sm:gap-2">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <div key={day} className="py-2">{day}</div>)}</div>
    <div className={`grid grid-cols-7 gap-1 sm:gap-2 ${loading ? 'opacity-50' : ''}`} aria-busy={loading}>{cells.map((date, index) => {
      if (!date) return <div key={`blank-${index}`} />
      const past = !!data && date < data.today
      const booked = unavailable.has(date)
      const isBlocked = blocked.has(date)
      const disabled = !selectUnavailable && (booked || isBlocked || (!allowPast && past))
      const ownStatus = own.get(date)
      return <button key={date} type="button" disabled={disabled || !onSelect} onClick={() => onSelect?.(date)} title={isBlocked ? blocked.get(date) || 'Blocked by Mr. E' : booked ? 'An approved event already occupies this date' : ownStatus ? `Your ${ownStatus.toLowerCase()} request` : past ? 'Past date' : 'Available'} className={`relative flex min-h-12 flex-col items-center justify-center rounded-lg border text-sm font-semibold sm:min-h-16 ${selectedDate === date ? 'border-teal bg-teal text-white ring-2 ring-teal/20' : booked ? 'border-coral/20 bg-coral/10 text-coral' : isBlocked ? 'border-gray-200 bg-gray-100 text-gray-400' : past && !allowPast ? 'border-transparent text-gray-300' : 'border-teal/10 bg-emerald-50/60 text-emerald-900 hover:border-teal hover:bg-teal/10'} disabled:cursor-not-allowed`}>
        {Number(date.slice(-2))}<span className={`mt-0.5 hidden text-[9px] font-medium sm:block ${selectedDate === date ? 'text-white' : 'opacity-75'}`}>{booked ? 'Booked' : isBlocked ? 'Blocked' : ownStatus === 'PENDING' ? 'Pending' : past && !allowPast ? 'Past' : 'Open'}</span>{ownStatus === 'PENDING' && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-amber-500" />}
      </button>
    })}</div>
    {loading && <p className="mt-3 flex items-center text-xs text-text-secondary"><Loader2 className="mr-1 h-3 w-3 animate-spin" />Refreshing availability…</p>}
    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-teal/10 pt-4 text-[11px] text-text-secondary"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Open</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-coral" />Approved event</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-gray-400" />Blocked / past</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-amber-500" />Your pending request</span></div>
  </section>
}
