'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Calendar, CreditCard, Clock, CheckCircle2, ArrowRight, Package, Bell, FileText } from 'lucide-react'

interface Booking {
  id: string
  eventType: string
  eventDate: string
  venue: string
  status: string
  totalPrice: number | null
  amountPaid: number
  remainingBalance: number | null
  package?: {
    name: string
  } | null
}

export default function ClientBookingsListPage() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ firstName: string; email: string; role: 'MASTER_ADMIN' | 'CLIENT'; lastName: string } | null>(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => setUser(data.user))

    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => setBookings(data.bookings || []))
      .finally(() => setLoading(false))
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><Clock className="w-3 h-3 mr-1" /> Pending Review</span>
      case 'APPROVED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"><CheckCircle2 className="w-3 h-3 mr-1" /> Approved</span>
      case 'REJECTED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">Rejected</span>
      case 'COMPLETED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-teal/15 text-teal">Completed</span>
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">{status}</span>
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={user as any} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">My Event Bookings</h1>
            <p className="text-text-secondary text-sm mt-1">Track your booking requests, event statuses, and payment progress.</p>
          </div>
          <Link
            href="/packages"
            className="px-5 py-2.5 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft flex items-center space-x-2 shrink-0"
          >
            <Package className="w-4 h-4" />
            <span>Book New Event</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
            <div className="w-8 h-8 rounded-full bg-teal/20 mx-auto mb-3 animate-pulse" />
            <p className="text-charcoal/60 text-sm">Loading your bookings...</p>
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-3">
            <Calendar className="w-12 h-12 text-teal/30 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-charcoal">No bookings yet</h3>
            <p className="text-sm text-text-secondary max-w-md mx-auto">
              Start planning your special day! Browse Mr. E&apos;s packages and submit a booking request.
            </p>
            <Link
              href="/packages"
              className="mt-4 inline-flex items-center px-5 py-2.5 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft"
            >
              Explore Packages <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <Link
                key={b.id}
                href={`/client/bookings/${b.id}`}
                className="block bg-white rounded-2xl p-5 sm:p-6 shadow-soft border border-teal/10 hover:border-teal/30 hover:shadow-md transition-all"
              >
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {getStatusBadge(b.status)}
                      <span className="font-semibold text-charcoal">
                        {b.package?.name || 'Custom'} Package ({b.eventType})
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-secondary">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-teal" />
                        {new Date(b.eventDate + 'T00:00:00').toLocaleDateString(undefined, {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span className="truncate max-w-[200px]">{b.venue}</span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right flex-shrink-0">
                    <p className="font-serif text-lg font-bold text-teal">
                      {b.totalPrice ? `₱${b.totalPrice.toLocaleString()}` : 'Price Pending'}
                    </p>
                    {b.totalPrice && (
                      <div className="text-[11px] text-text-secondary space-x-2">
                        <span className="text-emerald-700 font-medium">Paid: ₱{b.amountPaid.toLocaleString()}</span>
                        <span>Bal: ₱{(b.remainingBalance || 0).toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
