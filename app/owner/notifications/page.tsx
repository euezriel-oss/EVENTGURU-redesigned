'use client'

import { PortalShell } from '@/components/PortalShell'
import { NotificationCenter } from '@/components/NotificationCenter'

export default function OwnerNotificationsPage() {
  return <PortalShell role="MASTER_ADMIN" title="Notification center" description="New requests, client messages, payments, and ratings in one place.">
    <NotificationCenter role="MASTER_ADMIN" />
  </PortalShell>
}
