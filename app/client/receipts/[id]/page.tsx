'use client'

import { PortalShell } from '@/components/PortalShell'
import { ReceiptDetail } from '@/components/ReceiptViews'

export default function ClientReceiptPage() {
  return <PortalShell role="CLIENT" title="Official receipt" description="A printable record of your confirmed payment."><ReceiptDetail /></PortalShell>
}
