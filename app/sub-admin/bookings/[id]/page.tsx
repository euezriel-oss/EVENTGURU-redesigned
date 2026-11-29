'use client'

import { PortalShell } from '@/components/PortalShell'
import { SubAdminEventDetail } from '@/components/SubAdminEventDetail'

export default function SubAdminEventPage() {
  return <PortalShell role="SUB_ADMIN" title="Event details" description="Read-only coordination information supplied by Mr. E.">
    <SubAdminEventDetail />
  </PortalShell>
}
