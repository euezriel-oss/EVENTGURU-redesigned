'use client'

import { PortalShell } from '@/components/PortalShell'
import { NotificationCenter } from '@/components/NotificationCenter'

export default function ClientNotificationsPage() {
  return <PortalShell role="CLIENT" title="Notification center" description="Approvals, event updates, messages, payments, and receipts from Mr. E.">
    <NotificationCenter role="CLIENT" />
  </PortalShell>
}
