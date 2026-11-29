'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CalendarDays, MapPin } from 'lucide-react'
import { PortalShell, LoadingCard, EmptyState, StatusBadge } from '@/components/PortalShell'
import { AvailabilityCalendar } from '@/components/AvailabilityCalendar'

interface Booking { id: string; eventType: string; eventDate: string; venue: string; status: string; package?: { name: string } | null }
export default function ClientSchedulePage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null)
  useEffect(() => { fetch('/api/bookings', { cache: 'no-store' }).then((r) => r.json()).then((data) => setBookings(data.bookings || [])).catch(() => setBookings([])) }, [])
  return <PortalShell role="CLIENT" title="Your event schedule" description="Open dates are available for a new request. Your pending dates are marked amber, but only an approval reserves the date.">
    <div className="grid gap-6 lg:grid-cols-2"><AvailabilityCalendar />
      <section>{!bookings ? <LoadingCard /> : bookings.length === 0 ? <EmptyState title="No events scheduled" message="Choose a package or create a custom plan to begin." /> : <div className="space-y-3">{bookings.map((booking) => <Link key={booking.id} href={`/client/bookings/${booking.id}`} className="block rounded-2xl border border-teal/10 bg-white p-5 shadow-soft hover:border-teal/30"><div className="flex items-center justify-between gap-3"><h2 className="font-serif text-xl font-bold">{booking.package?.name || 'Custom event'} · {booking.eventType}</h2><StatusBadge status={booking.status} /></div><p className="mt-3 flex items-center gap-2 text-sm text-text-secondary"><CalendarDays className="h-4 w-4 text-teal" />{booking.eventDate}</p><p className="mt-1 flex items-center gap-2 text-sm text-text-secondary"><MapPin className="h-4 w-4 text-teal" />{booking.venue}</p></Link>)}</div>}</section>
    </div>
  </PortalShell>
}
