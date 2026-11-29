'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown, LogOut, Menu, MessageCircle, Shield, User, X } from 'lucide-react'
import { NotificationBell } from './NotificationBell'

export interface AppUser {
  id: string
  email: string
  role: 'MASTER_ADMIN' | 'SUB_ADMIN' | 'CLIENT'
  firstName: string
  lastName: string
  mustChangePassword?: boolean
  isActive?: boolean
}

type NavLink = { href: string; label: string }
const publicLinks: NavLink[] = [
  { href: '/', label: 'Home' }, { href: '/packages', label: 'Packages' },
  { href: '/about', label: 'About Mr. E' }, { href: '/gallery', label: 'Gallery' }, { href: '/contact', label: 'Contact' },
]
const linksFor = (role: AppUser['role']): NavLink[] => role === 'CLIENT' ? [
  { href: '/client/dashboard', label: 'Dashboard' }, { href: '/client/bookings', label: 'My Bookings' },
  { href: '/packages', label: 'Packages' }, { href: '/client/custom-plan', label: 'Custom Plan' },
  { href: '/client/chat', label: 'Chat' }, { href: '/client/receipts', label: 'Receipts' },
] : role === 'SUB_ADMIN' ? [
  { href: '/sub-admin/dashboard', label: 'Dashboard' }, { href: '/sub-admin/schedule', label: 'Schedule' },
  { href: '/sub-admin/notifications', label: 'Notifications' },
] : [
  { href: '/owner/dashboard', label: 'Dashboard' }, { href: '/owner/bookings', label: 'Bookings' },
  { href: '/owner/calendar', label: 'Calendar' }, { href: '/owner/payments', label: 'Payments' },
  { href: '/owner/chat', label: 'Chat' }, { href: '/owner/receipts', label: 'Receipts' }, { href: '/owner/packages', label: 'Packages' },
  { href: '/owner/clients', label: 'Clients' }, { href: '/owner/sub-admins', label: 'Sub-admins' },
  { href: '/owner/ratings', label: 'Ratings' }, { href: '/owner/reports', label: 'Reports' },
  { href: '/owner/settings', label: 'Settings' },
]

export type NavbarUser = Omit<AppUser, 'id'> & { id?: string }

export function Navbar({ user }: { user?: NavbarUser | null }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [chatUnread, setChatUnread] = useState(0)
  const pathname = usePathname()
  const router = useRouter()
  const links = user ? linksFor(user.role) : publicLinks
  const visible = user?.role === 'MASTER_ADMIN' ? links.slice(0, 4) : links
  const more = user?.role === 'MASTER_ADMIN' ? links.slice(4) : []
  const home = user?.role === 'CLIENT' ? '/client/dashboard' : user?.role === 'SUB_ADMIN' ? '/sub-admin/dashboard' : user ? '/owner/dashboard' : '/'
  const profile = user?.role === 'CLIENT' ? '/client/profile' : user?.role === 'MASTER_ADMIN' ? '/owner/settings' : null

  useEffect(() => { setMobileOpen(false); setMoreOpen(false) }, [pathname])
  useEffect(() => {
    if (!user || user.role === 'SUB_ADMIN') return
    const load = () => fetch('/api/chat', { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).then((d) => d && setChatUnread(d.unreadTotal || 0)).catch(() => {})
    load()
    const timer = window.setInterval(load, 5000)
    return () => window.clearInterval(timer)
  }, [user])

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }
  const navLink = (link: NavLink, mobile = false) => (
    <Link key={link.href} href={link.href} className={`${mobile ? 'block rounded-lg px-3 py-2.5' : 'whitespace-nowrap rounded-lg px-2.5 py-2 text-sm'} font-medium ${pathname === link.href || (link.href !== '/' && pathname.startsWith(`${link.href}/`)) ? 'bg-teal/10 text-teal' : 'text-[#5D696A] hover:bg-white hover:text-teal'}`}>
      {link.label}{link.label === 'Chat' && chatUnread > 0 && <span className="ml-1.5 rounded-full bg-coral px-1.5 py-0.5 text-[10px] text-white">{chatUnread}</span>}
    </Link>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-teal/10 bg-[#FAF7F2]/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link href={home} className="relative h-14 w-40 shrink-0 sm:w-48" aria-label="eventguru home">
          <Image src="/logo.png" alt="eventguru — E.L.A. Wedding & Event Decors" fill className="object-contain object-left" priority />
        </Link>
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main navigation">
          {visible.map((link) => navLink(link))}
          {more.length > 0 && <div className="relative">
            <button onClick={() => setMoreOpen(!moreOpen)} className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-[#5D696A] hover:bg-white hover:text-teal" aria-expanded={moreOpen}>More <ChevronDown className="h-4 w-4" /></button>
            {moreOpen && <div className="absolute right-0 top-11 grid w-52 gap-1 rounded-xl border border-teal/15 bg-white p-2 shadow-xl">{more.map((link) => navLink(link, true))}</div>}
          </div>}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {user ? <>
            <NotificationBell role={user.role} />
            {user.role !== 'SUB_ADMIN' && <Link href={`${user.role === 'CLIENT' ? '/client' : '/owner'}/chat`} className="relative rounded-full p-2 text-[#6B7778] hover:bg-white hover:text-teal" aria-label="Chat"><MessageCircle className="h-5 w-5" />{chatUnread > 0 && <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full bg-coral" />}</Link>}
            {profile && <Link href={profile} className="hidden items-center gap-2 rounded-lg border border-teal/15 bg-white px-3 py-2 text-xs font-semibold sm:flex" title={user.email}>{user.role === 'CLIENT' ? <User className="h-4 w-4 text-teal" /> : <Shield className="h-4 w-4 text-teal" />}<span className="max-w-20 truncate">{user.firstName}</span></Link>}
            <button onClick={logout} className="rounded-full p-2 text-[#6B7778] hover:bg-red-50 hover:text-coral" aria-label="Sign out"><LogOut className="h-5 w-5" /></button>
          </> : <div className="hidden items-center gap-2 sm:flex"><Link href="/login" className="px-3 py-2 text-sm font-semibold text-teal">Log in</Link><Link href="/register" className="rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white shadow-soft">Book now</Link></div>}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg p-2 text-charcoal hover:bg-white lg:hidden" aria-label="Toggle menu" aria-expanded={mobileOpen}>{mobileOpen ? <X /> : <Menu />}</button>
        </div>
      </div>
      {mobileOpen && <nav className="max-h-[calc(100vh-76px)] space-y-1 overflow-y-auto border-t border-teal/10 bg-background px-4 py-4 shadow-lg lg:hidden" aria-label="Mobile navigation">
        {links.map((link) => navLink(link, true))}
        {!user && <div className="flex gap-2 pt-3"><Link href="/login" className="flex-1 rounded-xl border border-teal px-4 py-3 text-center font-semibold text-teal">Log in</Link><Link href="/register" className="flex-1 rounded-xl bg-teal px-4 py-3 text-center font-semibold text-white">Book now</Link></div>}
        {user && <p className="border-t border-teal/10 px-3 pt-4 text-xs text-text-secondary">Signed in as {user.firstName} {user.lastName} · {user.role.replace('_', ' ')}</p>}
      </nav>}
    </header>
  )
}
