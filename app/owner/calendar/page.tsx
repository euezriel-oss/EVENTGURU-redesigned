'use client'

import { PortalShell } from '@/components/PortalShell'
import { ScheduleOverview } from '@/components/ScheduleOverview'

export default function OwnerCalendarPage() {
  return <PortalShell role="MASTER_ADMIN" title="Availability & event calendar" description="One approved event per date. Select any date to inspect requests or block and reopen availability; dates with approved events cannot be blocked.">
    <ScheduleOverview role="MASTER_ADMIN" calendarOnly />
  </PortalShell>
}
