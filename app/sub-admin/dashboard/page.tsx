'use client'

import { PortalShell } from '@/components/PortalShell'
import { ScheduleOverview } from '@/components/ScheduleOverview'

export default function SubAdminDashboardPage() {
  return <PortalShell role="SUB_ADMIN" title="Event schedule" description="Welcome to your read-only coordination view. See approved events and Mr. E’s latest reminders; schedule changes remain with the master admin.">
    <ScheduleOverview role="SUB_ADMIN" />
  </PortalShell>
}
