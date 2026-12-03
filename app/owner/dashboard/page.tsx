'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { usePortalUser } from '@/components/PortalProvider'
import { Calendar, CreditCard, Clock, CheckCircle2, AlertCircle, ArrowRight, Shield, Users, FileText } from 'lucide-react'

interface DashboardData {
  pendingBookingsCount: number
  pendingPaymentsCount: number
  totalUnpaidBalance: number
  thisMonthSales: number
  nextEvents: Array<{
    id: string
    eventType: string
    eventDate: string
    venue: string
    status: string
    client: { firstName: string; lastName: string; phone: string }
    package?: { name: string } | null
  }>
}

export default function OwnerDashboard() {
  const router = useRouter()
  const user = usePortalUser()
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/owner/dashboard')
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          router.push('/login')
          return
        }
        const resData = await res.json()
        if (!res.ok || resData.error) {
          setError('We could not load the dashboard. Please refresh to try again.')
          return
        }
        setData(resData)
      })
      .catch(() => setError('We could not load the dashboard. Please refresh to try again.'))
      .finally(() => setLoading(false))
  }, [router])

  if (loading || !data) {
    if (!loading && error) {
      return (
        <div className="min-h-screen bg-background flex flex-col">
          <Navbar />
          <main className="flex-1 flex items-center justify-center px-4">
            <p className="text-sm text-text-secondary" role="alert">{error}</p>
          </main>
        </div>
      )
    }
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-teal/20" />
          <p className="mt-4 text-charcoal/60">Loading Mr. E&apos;s command center...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-8">
        {/* Owner Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <Shield className="w-4 h-4" />
              <span>OWNER ADMINISTRATION PANEL</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Mr. E&apos;s Dashboard
            </h1>
            <p className="text-text-secondary text-sm">
              Overview of overlapping events, pending approvals, and financials.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/owner/bookings"
              className="px-4 py-2 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft"
            >
              Manage Bookings
            </Link>
            <Link
              href="/owner/payments"
              className="px-4 py-2 rounded-xl bg-white text-teal font-semibold text-sm border border-teal hover:bg-teal/5 transition-all"
            >
              Confirm Payments
            </Link>
          </div>
        </div>

        {/* 4 Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-2">
            <div className="flex items-center justify-between text-amber-800">
              <span className="text-xs font-semibold uppercase tracking-wider">Pending Approvals</span>
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-3xl font-serif font-bold text-charcoal">{data.pendingBookingsCount ?? 0}</p>
            <p className="text-xs text-ink-secondary">Requires your review</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-2">
            <div className="flex items-center justify-between text-coral">
              <span className="text-xs font-semibold uppercase tracking-wider">Payments to Confirm</span>
              <CreditCard className="w-5 h-5" />
            </div>
            <p className="text-3xl font-serif font-bold text-charcoal">{data.pendingPaymentsCount ?? 0}</p>
            <p className="text-xs text-ink-secondary">Submitted by clients</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-2">
            <div className="flex items-center justify-between text-teal">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Unpaid Balance</span>
              <CreditCard className="w-5 h-5" />
            </div>
            <p className="text-3xl font-serif font-bold text-charcoal">₱{(data.totalUnpaidBalance ?? 0).toLocaleString()}</p>
            <p className="text-xs text-ink-secondary">Pending collection</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-2">
            <div className="flex items-center justify-between text-emerald-700">
              <span className="text-xs font-semibold uppercase tracking-wider">This Month Sales</span>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-3xl font-serif font-bold text-charcoal">₱{(data.thisMonthSales ?? 0).toLocaleString()}</p>
            <p className="text-xs text-ink-secondary">Confirmed collections</p>
          </div>
        </div>

        {/* Next 5 Upcoming Events */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="font-serif text-2xl font-bold text-charcoal">
                Next 5 Scheduled Events
              </h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                Keep track of upcoming timelines to prevent overlaps.
              </p>
            </div>
            <Link
              href="/owner/calendar"
              className="text-sm font-semibold text-teal hover:underline flex items-center space-x-1"
            >
              <span>View full calendar</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {data.nextEvents.length === 0 ? (
            <p className="text-xs text-ink-secondary py-4">No upcoming events scheduled.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs text-ink-secondary uppercase tracking-wider">
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold">Client</th>
                    <th className="pb-3 font-semibold">Package & Type</th>
                    <th className="pb-3 font-semibold">Venue</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {data.nextEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-background/60 transition-colors">
                      <td className="py-4 font-medium text-charcoal">
                        {new Date(ev.eventDate).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-4">
                        <p className="font-semibold text-charcoal">
                          {ev.client.firstName} {ev.client.lastName}
                        </p>
                        <p className="text-xs text-ink-secondary">{ev.client.phone}</p>
                      </td>
                      <td className="py-4">
                        <span className="font-medium text-charcoal">{ev.package?.name || 'Custom Package'}</span>
                        <span className="block text-[11px] text-ink-secondary">{ev.eventType}</span>
                      </td>
                      <td className="py-4 text-ink-secondary">{ev.venue}</td>
                      <td className="py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            ev.status === 'APPROVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <Link
                          href={`/owner/bookings/${ev.id}`}
                          className="px-3 py-1.5 rounded-lg bg-teal/10 text-teal text-xs font-semibold hover:bg-teal hover:text-white transition-colors"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
