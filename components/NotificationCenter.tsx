'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Bell, CheckCheck, Loader2 } from 'lucide-react'
import { EmptyState } from './PortalShell'

interface Notice { id: string; title: string; message: string; type: string; isRead: boolean; createdAt: string; openedAt?: string | null; referenceId?: string | null; referenceType?: string | null }

export function NotificationCenter({ role }: { role: 'MASTER_ADMIN' | 'SUB_ADMIN' | 'CLIENT' }) {
  const [notices, setNotices] = useState<Notice[]>([])
  const [loading, setLoading] = useState(true)
  const base = role === 'CLIENT' ? '/client' : role === 'SUB_ADMIN' ? '/sub-admin' : '/owner'
  const load = () => fetch('/api/notifications', { cache: 'no-store' }).then((r) => r.json()).then((data) => setNotices(data.notifications || [])).finally(() => setLoading(false))
  useEffect(() => { load() }, [])
  const mark = async (id?: string) => {
    if (id) await fetch(`/api/notifications/${id}/read`, { method: 'PATCH' })
    else await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    await load()
  }
  const href = (notice: Notice) => (notice.referenceType === 'booking' || notice.referenceType === 'sub-admin-event') && notice.referenceId ? `${base}/bookings/${notice.referenceId}` : notice.referenceType === 'chat' ? `${base}/chat` : notice.referenceType === 'receipt' && notice.referenceId && role !== 'SUB_ADMIN' ? `${base}/receipts/${notice.referenceId}` : notice.referenceType === 'rating' && role === 'MASTER_ADMIN' ? '/owner/ratings' : null
  if (loading) return <div className="flex justify-center rounded-2xl bg-white p-12"><Loader2 className="animate-spin text-teal" /></div>
  return <div className="overflow-hidden rounded-2xl border border-teal/10 bg-white shadow-soft">
    <div className="flex items-center justify-between border-b border-teal/10 px-5 py-4"><p className="text-sm font-semibold">{notices.filter((item) => !item.isRead).length} unread</p>{notices.some((item) => !item.isRead) && <button onClick={() => mark()} className="flex items-center gap-1.5 text-xs font-semibold text-teal"><CheckCheck className="h-4 w-4" />Mark all read</button>}</div>
    {notices.length === 0 ? <div className="p-5"><EmptyState title="No notifications yet" message="Booking, event, and message updates will appear here." /></div> : <div className="divide-y divide-teal/5">{notices.map((notice) => {
      const content = <><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-serif text-lg font-bold">{notice.title}</h2>{!notice.isRead && <span className="h-2 w-2 rounded-full bg-coral" aria-label="Unread" />}</div><p className="mt-1 text-sm leading-relaxed text-text-secondary">{notice.message}</p><p className="mt-2 text-[11px] text-text-secondary">{new Date(notice.createdAt).toLocaleString()} · {notice.type.replaceAll('_', ' ')}{notice.openedAt ? ' · Opened' : ''}</p></div>{!notice.isRead && <button onClick={(event) => { event.preventDefault(); mark(notice.id) }} className="shrink-0 rounded-lg border border-teal/20 px-3 py-2 text-xs font-semibold text-teal">Mark read</button>}</>
      return href(notice) ? <Link key={notice.id} href={href(notice)!} onClick={() => !notice.isRead && mark(notice.id)} className={`flex gap-4 px-5 py-4 hover:bg-background ${!notice.isRead ? 'bg-teal/5' : ''}`}>{content}</Link> : <div key={notice.id} className={`flex gap-4 px-5 py-4 ${!notice.isRead ? 'bg-teal/5' : ''}`}><Bell className="mt-1 h-4 w-4 shrink-0 text-teal" />{content}</div>
    })}</div>}
  </div>
}
