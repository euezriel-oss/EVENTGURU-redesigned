import { ReactNode } from 'react'
import { PortalLayout } from '@/components/PortalLayout'

export default function ClientLayout({ children }: { children: ReactNode }) {
  return <PortalLayout role="CLIENT">{children}</PortalLayout>
}
