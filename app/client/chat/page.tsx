'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { PortalShell } from '@/components/PortalShell'
import { ChatPanel } from '@/components/ChatPanel'

function ClientChat() {
  const searchParams = useSearchParams()
  return <ChatPanel role="CLIENT" initialThreadId={searchParams.get('thread')} initialInquiry={searchParams.get('inquiry') === '1'} />
}

export default function ClientChatPage() {
  return <PortalShell role="CLIENT" title="Chat with Mr. E" description="Ask pre-booking questions, share inspiration photos, and confirm event details in one place.">
    <Suspense fallback={<div className="flex min-h-80 items-center justify-center rounded-2xl border border-teal/10 bg-white"><Loader2 className="animate-spin text-teal" /></div>}>
      <ClientChat />
    </Suspense>
  </PortalShell>
}
