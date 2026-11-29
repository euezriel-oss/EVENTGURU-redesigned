'use client'

import { useEffect, useState } from 'react'
import { Eye, EyeOff, Loader2, MessageSquare, Send } from 'lucide-react'
import { EmptyState } from './PortalShell'
import { RatingStars } from './RatingCard'

interface Rating { id: string; score: number; comment: string | null; adminReply: string | null; isPublic: boolean; createdAt: string; client: { firstName: string; lastName: string }; booking: { id: string; eventDate: string; eventType: string; package?: { name: string } | null } }

export function RatingsManager() {
  const [ratings, setRatings] = useState<Rating[] | null>(null)
  const [replies, setReplies] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => { fetch('/api/ratings', { cache: 'no-store' }).then((r) => r.json()).then((data) => setRatings(data.ratings || [])).catch(() => setRatings([])) }, [])
  const update = async (rating: Rating, patch: Record<string, unknown>) => {
    setBusy(rating.id); setMessage('')
    try { const response = await fetch(`/api/ratings/${rating.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setRatings((items) => (items || []).map((item) => item.id === rating.id ? data.rating : item)); setReplies((prev) => ({ ...prev, [rating.id]: '' })); setMessage('Saved.') } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save') } finally { setBusy('') }
  }
  if (!ratings) return <div className="flex justify-center rounded-2xl bg-white p-12"><Loader2 className="animate-spin text-teal" /></div>
  if (!ratings.length) return <EmptyState title="No ratings yet" message="Clients can rate completed events, and their words appear here for you to reply to and share." />
  const average = ratings.reduce((sum, rating) => sum + rating.score, 0) / ratings.length
  return <div className="space-y-5"><div className="flex items-center justify-between rounded-2xl border border-teal/10 bg-white p-5 shadow-soft"><div><p className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Average rating</p><p className="font-serif text-3xl font-bold">{average.toFixed(1)} / 5</p></div><RatingStars score={Math.round(average)} size="h-6 w-6" /></div>
    {message && <p className="text-xs text-teal" role="status">{message}</p>}
    <div className="space-y-4">{ratings.map((rating) => <article key={rating.id} className="rounded-2xl border border-teal/10 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex items-center gap-3"><RatingStars score={rating.score} /><span className="text-xs text-text-secondary">{rating.client.firstName} {rating.client.lastName} · {rating.booking.package?.name || 'Custom'} · {rating.booking.eventDate}</span></div>{rating.comment && <p className="mt-3 text-sm italic leading-relaxed text-text-secondary">“{rating.comment}”</p>}</div>
        <button onClick={() => update(rating, { isPublic: !rating.isPublic })} disabled={busy === rating.id} className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${rating.isPublic ? 'bg-emerald-100 text-emerald-800' : 'border border-gray-300 text-text-secondary'}`}>{rating.isPublic ? <><Eye className="h-3.5 w-3.5" />Shown on homepage</> : <><EyeOff className="h-3.5 w-3.5" />Private</>}</button>
      </div>
      {rating.adminReply ? <div className="mt-4 flex gap-2 rounded-xl bg-teal/5 p-4 text-sm"><MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-teal" /><div><p className="font-semibold text-teal">Your reply</p><p className="mt-1 text-text-secondary">{rating.adminReply}</p></div></div>
        : <div className="mt-4 flex flex-col gap-2 sm:flex-row"><input value={replies[rating.id] || ''} onChange={(event) => setReplies((prev) => ({ ...prev, [rating.id]: event.target.value }))} maxLength={1000} placeholder="Write a warm public reply…" className="min-w-0 flex-1 rounded-xl border border-teal/20 px-3 py-2.5 text-sm" /><button onClick={() => update(rating, { adminReply: replies[rating.id] })} disabled={!replies[rating.id]?.trim() || busy === rating.id} className="flex items-center justify-center gap-1.5 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"><Send className="h-4 w-4" />Reply</button></div>}
    </article>)}</div></div>
}
