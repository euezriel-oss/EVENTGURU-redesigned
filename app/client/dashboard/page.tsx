'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Calendar, CreditCard, Clock, CheckCircle2, AlertCircle, ArrowRight, Package } from 'lucide-react'

interface Booking {
  id: string
  eventType: string
  eventDate: string
  venue: string
  status: string
  totalPrice: number
  amountPaid: number
  remainingBalance: number
  package: {
    name: string
  }
}

interface User {
  email: string
  role: 'MASTER_ADMIN' | 'CLIENT'
  firstName: string
  lastName: string
  mustChangePassword?: boolean
}

export default function ClientDashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!data.user || data.user.role !== 'CLIENT') {
          window.location.href = '/login'
          return
        }
        setUser(data.user)
      })
      .catch(() => window.location.href = '/login')

    fetch('/api/bookings')
      .then((res) => res.json())
      .then((data) => setBookings(data.bookings || []))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-teal/20" />
          <p className="mt-4 text-charcoal/60">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const upcomingBooking = bookings.find((b) => b.status === 'APPROVED' || b.status === 'PENDING')
  const totalBalance = bookings.reduce((sum, b) => sum + (b.remainingBalance || 0), 0)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-8">
        {/* Welcome Banner */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Welcome, {user?.firstName || 'Valued Client'}
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Track your event planning, payments, and timeline with Mr. E.
            </p>
          </div>
          <Link
            href="/packages"
            className="px-5 py-2.5 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft flex items-center space-x-2 shrink-0"
          >
            <Package className="w-4 h-4" />
            <span>Book New Event</span>
          </Link>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-2">
            <div className="flex items-center justify-between text-teal">
              <span className="text-xs font-semibold uppercase tracking-wider">Total Bookings</span>
              <Calendar className="w-5 h-5" />
            </div>
            <p className="text-3xl font-serif font-bold text-charcoal">{bookings.length}</p>
            <p className="text-xs text-[#6B7778]">Events organized with eventguru</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-2">
            <div className="flex items-center justify-between text-teal">
              <span className="text-xs font-semibold uppercase tracking-wider">Remaining Balance</span>
              <CreditCard className="w-5 h-5" />
            </div>
            <p className="text-3xl font-serif font-bold text-charcoal">₱{totalBalance.toLocaleString()}</p>
            <p className="text-xs text-[#6B7778]">Across active bookings</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-2">
            <div className="flex items-center justify-between text-teal">
              <span className="text-xs font-semibold uppercase tracking-wider">Next Step</span>
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-lg font-serif font-bold text-charcoal truncate">
              {upcomingBooking ? `${upcomingBooking.package.name} (${upcomingBooking.status})` : 'No Active Booking'}
            </p>
            <p className="text-xs text-[#6B7778]">
              {upcomingBooking?.status === 'PENDING' ? 'Awaiting Mr. E approval' : 'In coordination'}
            </p>
          </div>
        </div>

        {/* Active Bookings List */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-serif text-2xl font-bold text-charcoal">
              My Bookings
            </h2>
            <Link
              href="/client/bookings"
              className="text-sm font-semibold text-teal hover:underline flex items-center space-x-1"
            >
              <span>View all</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-4">
              <Calendar className="w-12 h-12 text-teal/40 mx-auto" />
              <h3 className="font-serif text-xl font-semibold text-charcoal">No bookings yet</h3>
              <p className="text-sm text-text-secondary max-w-md mx-auto">
                Ready to celebrate? Browse our all-inclusive packages and book your date with Mr. E.
              </p>
              <Link
                href="/packages"
                className="inline-flex items-center px-6 py-3 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft"
              >
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl p-6 shadow-soft border border-teal/10 space-y-4 hover:shadow-soft-hover transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal/10 text-teal">
                        {b.eventType}
                      </span>
                      <h3 className="font-serif text-xl font-bold text-charcoal mt-1">
                        {b.package.name} Package
                      </h3>
                      <p className="text-xs text-[#6B7778] mt-0.5">
                        {new Date(b.eventDate).toLocaleDateString(undefined, {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        b.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : b.status === 'COMPLETED'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="border-t border-gray-100 pt-3 text-xs space-y-1.5 text-[#6B7778]">
                    <div className="flex justify-between">
                      <span>Venue:</span>
                      <span className="font-medium text-charcoal">{b.venue}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Price:</span>
                      <span className="font-medium text-charcoal">₱{b.totalPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Remaining Balance:</span>
                      <span className="font-semibold text-teal">₱{b.remainingBalance.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Link
                      href={`/client/bookings/${b.id}`}
                      className="flex-1 py-2 text-center rounded-lg border border-teal text-teal text-xs font-semibold hover:bg-teal/5 transition-colors"
                    >
                      View Details & Timeline
                    </Link>
                    {b.remainingBalance > 0 && b.status === 'APPROVED' && (
                      <Link
                        href={`/client/payment/${b.id}`}
                        className="flex-1 py-2 text-center rounded-lg bg-teal text-white text-xs font-semibold hover:bg-teal/90 transition-colors shadow-soft"
                      >
                        Make Payment
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
