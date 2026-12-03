import { ReactNode } from 'react'
import { PortalLayout } from '@/components/PortalLayout'

export default function SubAdminLayout({ children }: { children: ReactNode }) {
  return <PortalLayout role="SUB_ADMIN">{children}</PortalLayout>
}
