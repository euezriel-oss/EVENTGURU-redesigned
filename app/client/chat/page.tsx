'use client'

import { PortalShell } from '@/components/PortalShell'
import { ChatPanel } from '@/components/ChatPanel'

export default function ClientChatPage() {
  return <PortalShell role="CLIENT" title="Chat with Mr. E" description="Ask questions, share inspiration photos, and confirm event details in one calm thread per event.">
    <ChatPanel role="CLIENT" />
  </PortalShell>
}
