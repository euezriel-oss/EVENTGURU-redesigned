'use client'

import { PortalShell } from '@/components/PortalShell'
import { RatingsManager } from '@/components/RatingsManager'

export default function OwnerRatingsPage() {
  return <PortalShell role="MASTER_ADMIN" title="Client ratings & feedback" description="Reply warmly to client feedback and choose which completed-event ratings appear on the public homepage.">
    <RatingsManager />
  </PortalShell>
}
