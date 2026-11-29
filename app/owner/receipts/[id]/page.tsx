'use client'

import { PortalShell } from '@/components/PortalShell'
import { ReceiptDetail } from '@/components/ReceiptViews'

export default function OwnerReceiptPage() {
  return <PortalShell role="MASTER_ADMIN" title="Official receipt" description="A printable record of a confirmed client payment."><ReceiptDetail /></PortalShell>
}
