'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, CheckCheck } from 'lucide-react'

interface Notice {
  id: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
  referenceId?: string | null
  referenceType?: string | null
}

export function NotificationBell({ role }: { role: 'MASTER_ADMIN' | 'SUB_ADMIN' | 'CLIENT' }) {
  const [notices, setNotices] = useState<Notice[]>([])
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const base = role === 'CLIENT' ? '/client' : role === 'SUB_ADMIN' ? '/sub-admin' : '/owner'

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/notifications', { cache: 'no-store' })
      if (!response.ok) return
      const data = await response.json()
      setNotices(data.notifications || [])
      setUnread(data.unreadCount || 0)
    } catch { /* Keep the last known notifications during a temporary network failure. */ }
  }, [])

  useEffect(() => {
    load()
    const timer = window.setInterval(load, 5000)
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => { window.clearInterval(timer); document.removeEventListener('mousedown', close) }
  }, [load])

  const markAll = async () => {
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    setUnread(0)
    setNotices((items) => items.map((item) => ({ ...item, isRead: true })))
  }

  const hrefFor = (notice: Notice) => {
    if ((notice.referenceType === 'booking' || notice.referenceType === 'sub-admin-event') && notice.referenceId) return `${base}/bookings/${notice.referenceId}`
    if (notice.referenceType === 'rating') return role === 'MASTER_ADMIN' ? '/owner/ratings' : `${base}/notifications`
    if (notice.referenceType === 'chat') return `${base}/chat`
    if (notice.referenceType === 'receipt' && notice.referenceId && role !== 'SUB_ADMIN') return `${base}/receipts/${notice.referenceId}`
    return `${base}/notifications`
  }

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen(!open)} className="relative rounded-full p-2 text-[#6B7778] hover:bg-white hover:text-teal" aria-label={`${unread} unread notifications`} aria-expanded={open}>
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-coral px-1 py-0.5 text-[10px] font-bold text-white">{unread > 99 ? '99+' : unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-teal/15 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-teal/10 px-4 py-3">
            <p className="font-serif text-lg font-bold">Notifications</p>
            {unread > 0 && <button onClick={markAll} className="flex items-center gap-1 text-xs font-semibold text-teal"><CheckCheck className="h-3.5 w-3.5" /> Mark all read</button>}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notices.length === 0 ? <p className="p-6 text-center text-sm text-text-secondary">You’re all caught up.</p> : notices.slice(0, 8).map((notice) => (
              <Link key={notice.id} href={hrefFor(notice)} onClick={() => { setOpen(false); if (!notice.isRead) fetch(`/api/notifications/${notice.id}/read`, { method: 'PATCH' }).then(load) }} className={`block border-b border-teal/5 px-4 py-3 hover:bg-background ${!notice.isRead ? 'bg-teal/5' : ''}`}>
                <p className="text-sm font-semibold text-charcoal">{notice.title}</p>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-text-secondary">{notice.message}</p>
                <p className="mt-1 text-[10px] text-text-secondary">{new Date(notice.createdAt).toLocaleString()}</p>
              </Link>
            ))}
          </div>
          <Link href={`${base}/notifications`} onClick={() => setOpen(false)} className="block bg-background px-4 py-3 text-center text-xs font-bold text-teal">View notification center</Link>
        </div>
      )}
    </div>
  )
}
