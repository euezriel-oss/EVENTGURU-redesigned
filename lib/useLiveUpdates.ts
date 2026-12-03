'use client'

import { useCallback, useEffect, useState } from 'react'

export interface LiveNotice {
  id: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
  referenceId?: string | null
  referenceType?: string | null
}

/** One owner for notification and unread-chat polling across the navbar. */
export function useLiveUpdates(enabled: boolean, includeChat: boolean) {
  const [notices, setNotices] = useState<LiveNotice[]>([])
  const [notificationUnread, setNotificationUnread] = useState(0)
  const [chatUnread, setChatUnread] = useState(0)

  const refresh = useCallback(async () => {
    if (!enabled || document.hidden) return
    try {
      const [notificationResponse, chatResponse] = await Promise.all([
        fetch('/api/notifications', { cache: 'no-store' }),
        includeChat ? fetch('/api/chat/unread', { cache: 'no-store' }) : Promise.resolve(null),
      ])
      if (notificationResponse.ok) {
        const data = await notificationResponse.json()
        setNotices(data.notifications || [])
        setNotificationUnread(data.unreadCount || 0)
      }
      if (chatResponse?.ok) {
        const data = await chatResponse.json()
        setChatUnread(data.unreadTotal || 0)
      }
    } catch { /* Keep the last known counts during temporary network failures. */ }
  }, [enabled, includeChat])

  useEffect(() => {
    if (!enabled) {
      setNotices([])
      setNotificationUnread(0)
      setChatUnread(0)
      return
    }

    let timer: number | undefined
    const stop = () => {
      if (timer !== undefined) window.clearInterval(timer)
      timer = undefined
    }
    const start = () => {
      stop()
      if (document.hidden) return
      void refresh()
      timer = window.setInterval(() => void refresh(), 5000)
    }
    const onVisibilityChange = () => {
      if (document.hidden) stop()
      else start() // Refresh immediately when the tab becomes visible.
    }

    start()
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [enabled, refresh])

  return { notices, setNotices, notificationUnread, setNotificationUnread, chatUnread, refresh }
}
