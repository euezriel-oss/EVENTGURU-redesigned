'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { CalendarDays, Eye, MapPin, Palette, Users } from 'lucide-react'
import { LoadingCard, StatusBadge } from './PortalShell'

interface EventDetail { id: string; eventType: string; eventDate: string; venue: string; expectedGuestCount: number; preferredTheme?: string | null; status: string; package?: { name: string } | null; client: { firstName: string; lastName: string } }

export function SubAdminEventDetail() {
  const { id } = useParams<{ id: string }>()
  const [event, setEvent] = useState<EventDetail | null>(null)
  const [error, setError] = useState('')
  useEffect(() => { fetch(`/api/bookings/${id}`, { cache: 'no-store' }).then(async (response) => { const data = await response.json(); if (!response.ok) setError(data.error || 'Event unavailable'); else setEvent(data.booking) }).catch(() => setError('Could not load this event')) }, [id])
  if (error) return <div className="rounded-2xl border border-coral/20 bg-white p-8 text-center text-sm text-coral">{error}</div>
  if (!event) return <LoadingCard label="Loading read-only event details…" />
  return <div className="max-w-3xl rounded-2xl border border-teal/10 bg-white p-6 shadow-soft sm:p-8"><div className="flex flex-wrap items-start justify-between gap-3"><div><span className="flex items-center gap-1.5 text-xs font-semibold text-teal"><Eye className="h-4 w-4" />READ-ONLY EVENT DETAILS</span><h2 className="mt-2 font-serif text-3xl font-bold">{event.package?.name || 'Custom event'} · {event.eventType}</h2><p className="mt-1 text-sm text-text-secondary">{event.client.firstName} {event.client.lastName}</p></div><StatusBadge status={event.status} /></div><dl className="mt-7 grid gap-4 sm:grid-cols-2">{[[CalendarDays, 'Event date', event.eventDate], [MapPin, 'Venue', event.venue], [Users, 'Expected guests', String(event.expectedGuestCount)], [Palette, 'Theme', event.preferredTheme || 'Not specified']].map(([Icon, label, value]) => { const Glyph = Icon as typeof CalendarDays; return <div key={String(label)} className="rounded-xl bg-background p-4"><dt className="flex items-center gap-2 text-xs font-semibold text-text-secondary"><Glyph className="h-4 w-4 text-teal" />{String(label)}</dt><dd className="mt-2 text-sm font-semibold">{String(value)}</dd></div> })}</dl><p className="mt-6 rounded-xl bg-sage/10 p-4 text-xs leading-relaxed text-text-secondary">Sub-admin access is limited to this schedule information. Client contact details, payments, chat, reports, packages, settings, and all editing controls are restricted to Mr. E.</p></div>
}
