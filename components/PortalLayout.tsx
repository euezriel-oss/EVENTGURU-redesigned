import { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getSession, UserRole } from '@/lib/session'
import { dashboardFor } from '@/lib/routes'
import { PortalProvider } from './PortalProvider'

/**
 * Server-side session gate shared by the client, owner and sub-admin layouts.
 * Middleware is only a fast UX gate; this rechecks the live database user and
 * hands the verified session to every page through PortalProvider.
 */
export async function PortalLayout({ role, children }: { role: UserRole; children: ReactNode }) {
  const user = await getSession()
  if (!user) redirect('/login')
  if (user.role !== role) redirect(dashboardFor(user.role))
  if (user.mustChangePassword) redirect('/change-password')

  return <PortalProvider user={user}>{children}</PortalProvider>
}
