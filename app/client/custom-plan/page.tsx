'use client'

import { PortalShell } from '@/components/PortalShell'
import { BookingRequestForm } from '@/components/BookingRequestForm'

export default function CustomPlanPage() {
  return <PortalShell role="CLIENT" title="Request a custom event" description="Planning something the packages don't cover — a debut, an anniversary, a corporate dinner? Describe your celebration, choose an open date, and Mr. E will design a plan and quote with you personally.">
    <BookingRequestForm mode="CUSTOM" />
  </PortalShell>
}
