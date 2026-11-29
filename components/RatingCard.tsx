'use client'

import { FormEvent, useState } from 'react'
import { MessageSquare, Star } from 'lucide-react'

export function RatingStars({ score, size = 'h-4 w-4' }: { score: number; size?: string }) {
  return <span className="flex gap-0.5" aria-label={`${score} out of 5 stars`}>{[1, 2, 3, 4, 5].map((star) => <Star key={star} className={`${size} ${star <= score ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />)}</span>
}

export function RatingCard({ bookingId, existing, onSaved }: { bookingId: string; existing?: { id: string; score: number; comment?: string | null; adminReply?: string | null } | null; onSaved?: () => void }) {
  const [score, setScore] = useState(existing?.score || 0)
  const [comment, setComment] = useState(existing?.comment || '')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setSaving(true); setMessage('')
    try { const response = await fetch('/api/ratings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bookingId, score, comment }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setMessage('Thank you for sharing your experience.'); onSaved?.() } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not submit rating') } finally { setSaving(false) }
  }
  if (existing) return <div className="rounded-2xl border border-teal/10 bg-white p-5"><h3 className="font-serif text-xl font-bold">Your event rating</h3><div className="mt-3"><RatingStars score={existing.score} /></div>{existing.comment && <p className="mt-3 text-sm italic leading-relaxed text-text-secondary">“{existing.comment}”</p>}{existing.adminReply && <div className="mt-4 flex gap-2 rounded-xl bg-teal/5 p-4 text-sm"><MessageSquare className="h-4 w-4 shrink-0 text-teal" /><div><p className="font-semibold text-teal">Mr. E replied</p><p className="mt-1 text-text-secondary">{existing.adminReply}</p></div></div>}</div>
  return <form onSubmit={submit} className="rounded-2xl border border-teal/10 bg-white p-5"><h3 className="font-serif text-xl font-bold">How did your event feel?</h3><p className="mt-1 text-xs text-text-secondary">Your feedback helps Mr. E care for future celebrations.</p><div className="my-4 flex gap-2">{[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} onClick={() => setScore(star)} aria-label={`${star} stars`}><Star className={`h-8 w-8 ${star <= score ? 'fill-amber-400 text-amber-400' : 'text-gray-300 hover:text-amber-400'}`} /></button>)}</div><textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={2000} rows={3} className="w-full rounded-xl border border-teal/20 p-3 text-sm" placeholder="Share a few words (optional)" /><button disabled={!score || saving} className="mt-3 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? 'Sending…' : 'Submit rating'}</button>{message && <p className="mt-2 text-xs text-teal" role="status">{message}</p>}</form>
}
