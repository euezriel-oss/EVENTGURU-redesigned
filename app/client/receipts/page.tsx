'use client'

import { PortalShell } from '@/components/PortalShell'
import { ReceiptList } from '@/components/ReceiptViews'

export default function ClientReceiptsPage() {
  return <PortalShell role="CLIENT" title="Your receipts" description="Official receipts are created automatically whenever Mr. E confirms a payment. Open one to print or save it as a PDF.">
    <ReceiptList role="CLIENT" />
  </PortalShell>
}
