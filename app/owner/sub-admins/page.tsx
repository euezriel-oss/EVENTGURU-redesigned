'use client'

import { PortalShell } from '@/components/PortalShell'
import { SubAdminManager } from '@/components/SubAdminManager'

export default function OwnerSubAdminsPage() {
  return <PortalShell role="MASTER_ADMIN" title="Sub-admin team" description="Create read-only coordinators, manage access and temporary passwords, and send site plus email event reminders.">
    <SubAdminManager />
  </PortalShell>
}
