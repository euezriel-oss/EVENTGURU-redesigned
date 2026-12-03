export type PortalRole = 'MASTER_ADMIN' | 'SUB_ADMIN' | 'CLIENT'

/** Single source of truth for where each role lands after login or a wrong-area redirect. */
export function dashboardFor(role?: string): string {
  if (role === 'MASTER_ADMIN') return '/owner/dashboard'
  if (role === 'SUB_ADMIN') return '/sub-admin/dashboard'
  if (role === 'CLIENT') return '/client/dashboard'
  return '/login'
}
