'use client'

import { createContext, ReactNode, useContext } from 'react'
import { useLiveUpdates } from '@/lib/useLiveUpdates'

type LiveUpdatesValue = ReturnType<typeof useLiveUpdates>

const LiveUpdatesContext = createContext<LiveUpdatesValue | null>(null)

/** Mounted once per layout so every consumer shares one 5s poll instead of each navbar polling alone. */
export function LiveUpdatesProvider({ enabled, includeChat, children }: {
  enabled: boolean
  includeChat: boolean
  children: ReactNode
}) {
  const value = useLiveUpdates(enabled, includeChat)
  return <LiveUpdatesContext.Provider value={value}>{children}</LiveUpdatesContext.Provider>
}

/**
 * Reads the layout's shared poll when present; otherwise runs a local one.
 * The local poll is disabled whenever a provider exists, so counts never double-fetch.
 */
export function useSharedLiveUpdates(enabled: boolean, includeChat: boolean): LiveUpdatesValue {
  const shared = useContext(LiveUpdatesContext)
  const local = useLiveUpdates(enabled && !shared, includeChat)
  return shared ?? local
}
