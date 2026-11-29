'use client'

import { PortalShell } from '@/components/PortalShell'
import { NotificationCenter } from '@/components/NotificationCenter'

export default function SubAdminNotificationsPage() {
  return <PortalShell role="SUB_ADMIN" title="Notifications" description="Upcoming-event alerts, reminders, and updates sent by Mr. E. Opening a message records it as read.">
    <NotificationCenter role="SUB_ADMIN" />
  </PortalShell>
}
