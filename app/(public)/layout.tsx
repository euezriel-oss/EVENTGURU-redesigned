import { ReactNode } from 'react'
import { getSession } from '@/lib/session'
import { PortalProvider } from '@/components/PortalProvider'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'

/** Shared public chrome: the session is resolved once on the server, not per page. */
export default async function PublicLayout({ children }: { children: ReactNode }) {
  const user = await getSession()

  return (
    <PortalProvider user={user}>
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar user={user} />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
      </div>
    </PortalProvider>
  )
}
