'use client'

import { PortalShell } from '@/components/PortalShell'
import { ReceiptList } from '@/components/ReceiptViews'

export default function OwnerReceiptsPage() {
  return <PortalShell role="MASTER_ADMIN" title="Receipts" description="Every confirmed payment, numbered automatically by year. Open any receipt to print or save it as a PDF.">
    <ReceiptList role="MASTER_ADMIN" />
  </PortalShell>
}
