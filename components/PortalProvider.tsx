'use client'

import { createContext, ReactNode, useContext } from 'react'
import type { AppUser } from './Navbar'
import { LiveUpdatesProvider } from './LiveUpdatesProvider'
import { FeedbackProvider } from './FeedbackProvider'

const PortalUserContext = createContext<AppUser | null | undefined>(undefined)

/**
 * Supplies the server-verified session to every client component in a layout,
 * so pages no longer need their own /api/auth/me round-trip (and loading flash).
 */
export function PortalProvider({ user, children }: { user: AppUser | null; children: ReactNode }) {
  return (
    <PortalUserContext.Provider value={user}>
      <FeedbackProvider>
        <LiveUpdatesProvider enabled={Boolean(user)} includeChat={user?.role !== 'SUB_ADMIN'}>
          {children}
        </LiveUpdatesProvider>
      </FeedbackProvider>
    </PortalUserContext.Provider>
  )
}

export function useOptionalPortalUser(): AppUser | null | undefined {
  return useContext(PortalUserContext)
}

/** Session guaranteed by the portal layout's server-side role check. */
export function usePortalUser(): AppUser {
  const user = useContext(PortalUserContext)
  if (!user) throw new Error('usePortalUser must be used inside a portal layout with an authenticated session')
  return user
}
