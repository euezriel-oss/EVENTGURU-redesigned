'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, CalendarCheck, Loader2, Minus, Plus } from 'lucide-react'
import { AvailabilityCalendar } from './AvailabilityCalendar'
import { CancellationAgreementModal } from './CancellationAgreementModal'

interface PackageLike { id: string; name: string; eventType: string; baseGuestCount: number; inclusions: string; basePrice: number | null }
interface AddOnOption { id: string; name: string; description: string | null; unit: string; price: number | null; isPlaceholder: boolean }

export function BookingRequestForm({ mode, pkg }: { mode: 'PACKAGE' | 'CUSTOM'; pkg?: PackageLike }) {
  const router = useRouter()
  const [addOns, setAddOns] = useState<AddOnOption[]>([])
  const [selected, setSelected] = useState<Record<string, number>>({})
  const [eventDate, setEventDate] = useState('')
  const [venue, setVenue] = useState('')
  const [guests, setGuests] = useState(pkg?.baseGuestCount || 100)
  const [eventType, setEventType] = useState('')
  const [theme, setTheme] = useState('')
  const [notes, setNotes] = useState('')
  const [budgetRange, setBudgetRange] = useState('')
  const [decorWishes, setDecorWishes] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [accepted, setAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (mode !== 'PACKAGE') return
    fetch('/api/add-ons').then((r) => r.json()).then((data) => setAddOns(data.addOns || [])).catch(() => {})
  }, [mode])

  const toggleAddOn = (id: string) => setSelected((prev) => { const next = { ...prev }; if (next[id]) delete next[id]; else next[id] = 1; return next })
  const bump = (id: string, delta: number) => setSelected((prev) => ({ ...prev, [id]: Math.max(1, Math.min(100, (prev[id] || 1) + delta)) }))

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    if (!eventDate || !venue) return setError('Choose an available date and enter the venue.')
    if (mode === 'CUSTOM' && !eventType.trim()) return setError('Describe the occasion you are planning.')
    if (!accepted) return setError('Please accept the cancellation agreement first.')
    setSubmitting(true)
    try {
      let response: Response
      if (mode === 'PACKAGE' && pkg) {
        response = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'PACKAGE', packageId: pkg.id, eventType: pkg.eventType, eventDate, venue, expectedGuestCount: guests, preferredTheme: theme, notes, budgetRange, selectedAddOns: Object.entries(selected).map(([addOnId, quantity]) => ({ addOnId, quantity })), agreementAccepted: true }) })
      } else {
        const form = new FormData()
        form.set('type', 'CUSTOM'); form.set('eventType', eventType.trim()); form.set('eventDate', eventDate); form.set('venue', venue.trim())
        form.set('expectedGuestCount', String(guests)); form.set('preferredTheme', theme); form.set('notes', notes)
        form.set('budgetRange', budgetRange); form.set('decorWishes', decorWishes); form.set('agreementAccepted', 'true')
        files.slice(0, 6).forEach((file) => form.append('referencePhotos', file))
        response = await fetch('/api/bookings', { method: 'POST', body: form })
      }
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not send your request.')
      router.push('/client/bookings?submitted=1')
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.') } finally { setSubmitting(false) }
  }

  const field = 'w-full rounded-xl border border-teal/20 bg-white px-3 py-2.5 text-sm focus:border-teal focus:outline-none'

  return <div className="grid gap-6 lg:grid-cols-2">
    <AvailabilityCalendar selectedDate={eventDate} onSelect={setEventDate} />
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-teal/10 bg-white p-5 shadow-soft sm:p-6">
      {mode === 'PACKAGE' && pkg && <div className="rounded-xl bg-teal/5 p-4"><p className="font-serif text-lg font-bold">{pkg.name} Package</p><p className="mt-0.5 text-xs text-text-secondary">{pkg.baseGuestCount} base guests · Mr. E will confirm the total with you personally — no price is calculated here.</p></div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="mb-1 block text-xs font-bold">Chosen date *</span>
          <div className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${eventDate ? 'border-teal bg-teal/5 font-semibold text-teal' : 'border-dashed border-teal/30 text-text-secondary'}`}><CalendarCheck className="h-4 w-4" />{eventDate || 'Pick from the calendar'}</div>
        </label>
        <label className="block"><span className="mb-1 block text-xs font-bold">Expected guests *</span>
          <input type="number" min={1} max={1000} value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={field} required />
        </label>
      </div>
      <label className="block"><span className="mb-1 block text-xs font-bold">Venue / location *</span>
        <input value={venue} onChange={(e) => setVenue(e.target.value)} maxLength={200} className={field} placeholder="e.g. San Sebastian Cathedral, Bacolod" required />
      </label>
      {mode === 'CUSTOM' && <>
        <label className="block"><span className="mb-1 block text-xs font-bold">Occasion *</span>
          <input value={eventType} onChange={(e) => setEventType(e.target.value)} maxLength={80} className={field} placeholder="e.g. Golden wedding anniversary" required />
        </label>
        <label className="block"><span className="mb-1 block text-xs font-bold">Budget range (shared with Mr. E only)</span>
          <select value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)} className={field}><option value="">Prefer to discuss</option><option>Under ₱50,000</option><option>₱50,000 – ₱100,000</option><option>₱100,000 – ₱200,000</option><option>Above ₱200,000</option></select>
        </label>
        <label className="block"><span className="mb-1 block text-xs font-bold">Decor wishes & must-haves</span>
          <textarea value={decorWishes} onChange={(e) => setDecorWishes(e.target.value)} maxLength={2000} rows={3} className={`${field} resize-none`} placeholder="Tell Mr. E the mood, colors, and details you dream of…" />
        </label>
        <label className="block"><span className="mb-1 block text-xs font-bold">Reference photos (up to 6)</span>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, 6))} className="w-full text-xs" />
          {files.length > 0 && <span className="mt-1 block text-[11px] text-teal">{files.length} photo{files.length > 1 ? 's' : ''} ready · JPG, PNG, WEBP, or GIF up to 5 MB each</span>}
        </label>
      </>}
      {mode === 'PACKAGE' && <>
        <label className="block"><span className="mb-1 block text-xs font-bold">Preferred theme / colors</span>
          <input value={theme} onChange={(e) => setTheme(e.target.value)} maxLength={120} className={field} placeholder="e.g. Sage green & cream, rustic elegance" />
        </label>
        {addOns.length > 0 && <fieldset><legend className="mb-2 text-xs font-bold">Optional add-ons</legend>
          <div className="grid gap-2 sm:grid-cols-2">{addOns.map((addOn) => { const qty = selected[addOn.id]
            return <div key={addOn.id} className={`rounded-xl border p-3 ${qty ? 'border-teal bg-teal/5' : 'border-teal/15'}`}>
              <button type="button" onClick={() => toggleAddOn(addOn.id)} className="flex w-full items-center justify-between gap-2 text-left">
                <span><span className="block text-sm font-semibold">{addOn.name}</span><span className="text-[11px] text-text-secondary">{addOn.price !== null ? `₱${addOn.price.toLocaleString()} · ${addOn.unit}` : `Price on inquiry · ${addOn.unit}`}</span></span>
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${qty ? 'bg-teal text-white' : 'border border-gray-300'}`}>{qty && <Minus className="h-3 w-3" />}</span>
              </button>
              {qty !== undefined && <div className="mt-2 flex items-center gap-2"><button type="button" onClick={() => bump(addOn.id, -1)} className="rounded border p-1" aria-label="Fewer"><Minus className="h-3 w-3" /></button><span className="text-xs font-bold">{qty}</span><button type="button" onClick={() => bump(addOn.id, 1)} className="rounded border p-1" aria-label="More"><Plus className="h-3 w-3" /></button></div>}
            </div> })}
          </div>
        </fieldset>}
        <label className="block"><span className="mb-1 block text-xs font-bold">Notes for Mr. E</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} rows={2} className={`${field} resize-none`} placeholder="Special requests, timings, anything else…" />
        </label>
      </>}
      <CancellationAgreementModal accepted={accepted} onAccept={() => setAccepted(true)} />
      {error && <p className="flex items-start gap-2 rounded-xl border border-coral/30 bg-coral/10 p-3 text-xs font-medium text-coral" role="alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}</p>}
      <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-5 py-3.5 font-semibold text-white shadow-soft hover:bg-teal/90 disabled:opacity-50">
        {submitting ? <><Loader2 className="h-4 w-4 animate-spin" />Sending your request…</> : 'Send booking request to Mr. E'}
      </button>
      <p className="text-center text-[11px] text-text-secondary">Your date is held only after Mr. E approves. Pending requests do not block the date for others.</p>
    </form>
  </div>
}
