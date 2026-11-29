'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, Check, Loader2, Lock } from 'lucide-react'
import { Navbar, AppUser } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { BookingRequestForm } from '@/components/BookingRequestForm'

interface Package {
  id: string
  name: string
  eventType: string
  basePrice: number | null
  baseGuestCount: number
  inclusions: string
  isPlaceholder: boolean
}

export default function PackageDetailPage() {
  const params = useParams<{ id: string }>()
  const [pkg, setPkg] = useState<Package | null>(null)
  const [showPrices, setShowPrices] = useState(false)
  const [user, setUser] = useState<AppUser | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    fetch(`/api/packages/${params.id}`, { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) { setMissing(true); return }
        const data = await response.json()
        setPkg(data.package)
        setShowPrices(Boolean(data.showPrices))
      })
      .catch(() => setMissing(true))
    fetch('/api/auth/me', { cache: 'no-store' }).then((r) => r.json()).then((data) => setUser(data.user || null)).catch(() => {})
  }, [params.id])

  if (missing) return <div className="flex min-h-screen flex-col bg-background"><Navbar user={user} /><main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center"><h1 className="font-serif text-4xl font-bold">Package not found</h1><p className="mt-3 text-sm text-text-secondary">This package may have been retired. Explore the current collection instead.</p><Link href="/packages" className="mt-6 rounded-xl bg-teal px-6 py-3 text-sm font-semibold text-white">Back to packages</Link></main><Footer /></div>

  if (!pkg) return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-teal" /></div>

  const inclusions: string[] = (() => { try { return JSON.parse(pkg.inclusions || '[]') } catch { return [] } })()

  return <div className="flex min-h-screen flex-col bg-background">
    <Navbar user={user} />
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link href="/packages" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-teal"><ArrowLeft className="h-4 w-4" />Back to all packages</Link>

      <div className="rounded-2xl border border-teal/10 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">{pkg.eventType}</span><span className="text-xs text-text-secondary">Base: {pkg.baseGuestCount} guests</span></div>
        <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">{pkg.name} Package</h1>
        <div className="mt-4 flex items-center gap-2 font-serif text-3xl font-bold text-teal">
          {showPrices && pkg.basePrice !== null ? <>₱{pkg.basePrice.toLocaleString()}<span className="text-xs font-medium text-text-secondary">/ {pkg.baseGuestCount} guests</span></>
            : <span className="flex items-center gap-2 text-base font-medium italic text-text-secondary"><Lock className="h-4 w-4" />Price shared personally by Mr. E</span>}
        </div>
        <div className="mt-6 border-t border-teal/10 pt-6">
          <h2 className="mb-4 font-serif text-xl font-semibold">Package inclusions</h2>
          <div className="grid gap-3 sm:grid-cols-2">{inclusions.map((inc, index) => <div key={index} className="flex items-start text-sm"><Check className="mr-2 mt-0.5 h-4 w-4 shrink-0 text-sage" /><span className={inc.includes('[PLACEHOLDER]') ? 'italic text-text-secondary' : ''}>{inc.replace('[PLACEHOLDER]', '')}</span></div>)}</div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-serif text-2xl font-bold sm:text-3xl">Choose your date & request this package</h2>
        <p className="mb-6 mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">Pick an open date on the calendar, tell us about your celebration, and accept the cancellation agreement. Mr. E reviews every request personally and confirms the agreed total with you before any payment.</p>
        {user?.role === 'CLIENT' ? <BookingRequestForm mode="PACKAGE" pkg={pkg} />
          : <div className="rounded-2xl border border-dashed border-teal/30 bg-white/70 p-8 text-center"><h3 className="font-serif text-xl font-bold">Sign in to request this date</h3><p className="mx-auto mt-2 max-w-md text-sm text-text-secondary">Create a free client account so Mr. E can follow up on your request and keep your planning in one place.</p><div className="mt-5 flex flex-wrap justify-center gap-3"><Link href={`/login?redirect=/packages/${pkg.id}`} className="rounded-xl bg-teal px-6 py-3 text-sm font-semibold text-white">Log in</Link><Link href="/register" className="rounded-xl border border-teal px-6 py-3 text-sm font-semibold text-teal">Create account</Link></div></div>}
      </section>
    </main>
    <Footer />
  </div>
}
