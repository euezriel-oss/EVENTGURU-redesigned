import { ReactNode } from 'react'
import { PortalLayout } from '@/components/PortalLayout'

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return <PortalLayout role="MASTER_ADMIN">{children}</PortalLayout>
}
