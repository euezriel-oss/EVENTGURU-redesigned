'use client'

import { PortalShell } from '@/components/PortalShell'
import { ChatPanel } from '@/components/ChatPanel'

export default function OwnerChatPage() {
  return <PortalShell role="MASTER_ADMIN" title="Client conversations" description="Every booking has its own thread, and general inquiries land here too. Unread conversations are sorted to the top.">
    <ChatPanel role="MASTER_ADMIN" />
  </PortalShell>
}
