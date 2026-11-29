'use client'

import { PortalShell } from '@/components/PortalShell'
import { ScheduleOverview } from '@/components/ScheduleOverview'

export default function SubAdminSchedulePage() {
  return <PortalShell role="SUB_ADMIN" title="Schedule & calendar" description="Approved and completed events only. This view is read-only.">
    <ScheduleOverview role="SUB_ADMIN" calendarOnly />
  </PortalShell>
}
