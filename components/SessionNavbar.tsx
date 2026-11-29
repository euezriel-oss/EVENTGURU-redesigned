'use client'

import { useEffect, useState } from 'react'
import { AppUser, Navbar } from './Navbar'

/** Session-backed navigation for existing management screens. */
export function SessionNavbar() {
  const [user, setUser] = useState<AppUser | null>(null)
  useEffect(() => { fetch('/api/auth/me', { cache: 'no-store' }).then((r) => r.json()).then((data) => setUser(data.user || null)).catch(() => {}) }, [])
  return <Navbar user={user} />
}
