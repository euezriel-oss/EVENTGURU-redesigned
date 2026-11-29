'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import {
  Calendar,
  Users,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  Eye,
  Check,
  X,
  Shield,
  Loader,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react'

interface BookingItem {
  id: string
  eventType: string
  eventDate: string
  venue: string
  expectedGuestCount: number
  preferredTheme?: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED'
  totalPrice: number | null
  amountPaid: number
  remainingBalance: number | null
  createdAt: string
  client: {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string
  }
  package?: {
    id: string
    name: string
  } | null
}

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings')
      const data = await res.json()
      setBookings(data.bookings || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBookings()
  }, [])

  const handleApprove = async (id: string) => {
    setActionLoading(id)
    try {
      const res = await fetch(`/api/bookings/${id}/approve`, { method: 'POST' })
      if (res.ok) {
        await fetchBookings()
      } else {
        alert('Failed to approve booking.')
      }
    } catch (err) {
      alert('Error approving booking.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleOpenReject = (id: string) => {
    setSelectedBookingId(id)
    setRejectReason('')
    setRejectModalOpen(true)
  }

  const handleConfirmReject = async () => {
    if (!selectedBookingId || !rejectReason.trim()) {
      alert('Please enter a reason for rejecting.')
      return
    }
    setActionLoading(selectedBookingId)
    try {
      const res = await fetch(`/api/bookings/${selectedBookingId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason }),
      })
      if (res.ok) {
        setRejectModalOpen(false)
        await fetchBookings()
      } else {
        alert('Failed to reject booking.')
      }
    } catch (err) {
      alert('Error rejecting booking.')
    } finally {
      setActionLoading(null)
    }
  }

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = filterStatus === 'ALL' || b.status === filterStatus
    const searchLower = searchQuery.toLowerCase()
    const matchesSearch =
      !searchQuery ||
      b.client.firstName.toLowerCase().includes(searchLower) ||
      b.client.lastName.toLowerCase().includes(searchLower) ||
      b.client.email.toLowerCase().includes(searchLower) ||
      b.venue.toLowerCase().includes(searchLower) ||
      (b.package?.name && b.package.name.toLowerCase().includes(searchLower)) ||
      b.eventType.toLowerCase().includes(searchLower)
    return matchesStatus && matchesSearch
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><Clock className="w-3 h-3 mr-1" /> Pending</span>
      case 'APPROVED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"><CheckCircle2 className="w-3 h-3 mr-1" /> Approved</span>
      case 'REJECTED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" /> Rejected</span>
      case 'COMPLETED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-teal/15 text-teal"><Check className="w-3 h-3 mr-1" /> Completed</span>
      case 'CANCELLED':
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">Cancelled</span>
      default:
        return <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">{status}</span>
    }
  }

  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length
  const approvedCount = bookings.filter((b) => b.status === 'APPROVED').length

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={{ email: 'e.eventguru@gmail.com', role: 'MASTER_ADMIN', firstName: 'Edson', lastName: 'Azuelo' }} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <Shield className="w-4 h-4" />
              <span>BOOKING OPERATIONS</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              All Client Bookings
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Review new requests, manage approved dates, and monitor event details.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200">
              {pendingCount} Pending Review
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
              {approvedCount} Confirmed
            </span>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-teal/10 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by client, venue, package, or event type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-background/50"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
            {['ALL', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  filterStatus === status
                    ? 'bg-teal text-white shadow-soft'
                    : 'bg-background hover:bg-teal/10 text-charcoal'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
            <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
            <p className="text-charcoal/60 text-sm">Loading bookings catalog...</p>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-3">
            <Calendar className="w-12 h-12 text-teal/30 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-charcoal">No bookings found</h3>
            <p className="text-sm text-text-secondary">
              {searchQuery || filterStatus !== 'ALL'
                ? 'Try adjusting your search query or filter.'
                : 'No client booking requests have been recorded yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl p-5 sm:p-6 shadow-soft border border-teal/10 hover:border-teal/30 transition-all flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
              >
                {/* Left: Event & Client info */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {getStatusBadge(b.status)}
                    <span className="font-semibold text-charcoal text-base">
                      {b.package?.name || 'Custom Package'} ({b.eventType})
                    </span>
                    <span className="text-xs text-text-secondary">
                      Ref: #{b.id.slice(-6).toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-2 gap-x-4 text-xs text-text-secondary">
                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-4 h-4 text-teal shrink-0" />
                      <span className="font-medium text-charcoal">
                        {new Date(b.eventDate + 'T00:00:00').toLocaleDateString(undefined, {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <MapPin className="w-4 h-4 text-teal shrink-0" />
                      <span className="truncate">{b.venue}</span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <Users className="w-4 h-4 text-teal shrink-0" />
                      <span>{b.expectedGuestCount} Expected Guests</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs border-t border-gray-100">
                    <span className="font-semibold text-charcoal">
                      Client: {b.client.firstName} {b.client.lastName}
                    </span>
                    <a href={`tel:${b.client.phone}`} className="text-teal hover:underline flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {b.client.phone}
                    </a>
                    <a href={`mailto:${b.client.email}`} className="text-text-secondary hover:underline flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {b.client.email}
                    </a>
                  </div>
                </div>

                {/* Right: Financials & Action Buttons */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0 w-full lg:w-auto border-t lg:border-t-0 pt-4 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="text-xs text-text-secondary">Total Contract</p>
                    <p className="font-serif text-lg font-bold text-teal">
                      {b.totalPrice ? `₱${b.totalPrice.toLocaleString()}` : 'Custom Quote Pending'}
                    </p>
                    {b.totalPrice && (
                      <p className="text-[11px] text-text-secondary">
                        Paid: ₱{b.amountPaid.toLocaleString()} | Bal: ₱{(b.remainingBalance || 0).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {b.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleApprove(b.id)}
                          disabled={actionLoading === b.id}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-soft flex items-center space-x-1 disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleOpenReject(b.id)}
                          disabled={actionLoading === b.id}
                          className="px-3.5 py-2 rounded-xl bg-white border border-red-300 text-red-600 hover:bg-red-50 font-semibold text-xs transition-all flex items-center space-x-1 disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}

                    <Link
                      href={`/owner/bookings/${b.id}`}
                      className="px-4 py-2 rounded-xl bg-teal text-white hover:bg-teal/90 font-semibold text-xs transition-all shadow-soft flex items-center space-x-1 ml-auto sm:ml-0"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Manage Detail</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Reject Modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-serif text-xl font-bold text-charcoal">
                Decline Booking Request
              </h3>
              <button
                onClick={() => setRejectModalOpen(false)}
                className="text-charcoal/40 hover:text-charcoal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              Please specify the reason for declining. This message will be sent directly to the client as an in-app notification.
            </p>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Reason for Rejection *
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Schedule already fully booked, venue outside service radius, etc."
                rows={4}
                className="w-full p-3 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-charcoal hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                disabled={!rejectReason.trim()}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-50 shadow-soft"
              >
                Confirm Decline
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
