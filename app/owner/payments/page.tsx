'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Check,
  X,
  Shield,
  Loader,
  Calendar,
  DollarSign,
  Phone,
  Mail,
} from 'lucide-react'

interface PaymentItem {
  id: string
  amount: number
  method: string
  referenceNumber: string
  status: 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'REJECTED'
  rejectionReason?: string | null
  createdAt: string
  booking: {
    id: string
    eventType: string
    eventDate: string
    venue: string
    totalPrice: number | null
    amountPaid: number
    remainingBalance: number | null
    client: {
      firstName: string
      lastName: string
      email: string
      phone: string
    }
    package?: {
      name: string
    } | null
  }
}

export default function OwnerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('PENDING_CONFIRMATION')
  const [searchQuery, setSearchQuery] = useState('')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')

  const fetchPayments = async () => {
    try {
      const res = await fetch(`/api/payments?status=${filterStatus}`)
      const data = await res.json()
      setPayments(data.payments || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPayments()
  }, [filterStatus])

  const handleConfirm = async (id: string) => {
    setActionLoading(id)
    try {
      const res = await fetch(`/api/payments/${id}/confirm`, { method: 'POST' })
      if (res.ok) {
        await fetchPayments()
      } else {
        const errData = await res.json()
        alert(errData.error || 'Failed to confirm payment.')
      }
    } catch {
      alert('Error confirming payment.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleOpenReject = (id: string) => {
    setSelectedPaymentId(id)
    setRejectReason('')
    setRejectModalOpen(true)
  }

  const handleConfirmReject = async () => {
    if (!selectedPaymentId || !rejectReason.trim()) {
      alert('Please enter a rejection reason.')
      return
    }
    setActionLoading(selectedPaymentId)
    try {
      const res = await fetch(`/api/payments/${selectedPaymentId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason }),
      })
      if (res.ok) {
        setRejectModalOpen(false)
        await fetchPayments()
      } else {
        alert('Failed to reject payment.')
      }
    } catch {
      alert('Error rejecting payment.')
    } finally {
      setActionLoading(null)
    }
  }

  const filteredPayments = payments.filter((p) => {
    const searchLower = searchQuery.toLowerCase()
    return (
      !searchQuery ||
      p.referenceNumber.toLowerCase().includes(searchLower) ||
      p.booking.client.firstName.toLowerCase().includes(searchLower) ||
      p.booking.client.lastName.toLowerCase().includes(searchLower) ||
      p.booking.client.email.toLowerCase().includes(searchLower) ||
      (p.booking.package?.name && p.booking.package.name.toLowerCase().includes(searchLower))
    )
  })

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={{ email: 'e.eventguru@gmail.com', role: 'MASTER_ADMIN', firstName: 'Edson', lastName: 'Azuelo' }} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <Shield className="w-4 h-4" />
              <span>FINANCIAL OPERATIONS</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Payment Confirmations
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Verify client payment receipts (GCash, Bank Transfer, Cash) and update balances.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-200">
              Pending Verification
            </span>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-teal/10 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-charcoal/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by reference number, client name, or package..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-background/50"
            />
          </div>

          <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
            {[
              { key: 'PENDING_CONFIRMATION', label: 'Pending Review' },
              { key: 'CONFIRMED', label: 'Confirmed' },
              { key: 'REJECTED', label: 'Rejected' },
              { key: 'ALL', label: 'All Payments' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilterStatus(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  filterStatus === tab.key
                    ? 'bg-teal text-white shadow-soft'
                    : 'bg-background hover:bg-teal/10 text-charcoal'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Payments List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
            <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
            <p className="text-charcoal/60 text-sm">Loading payment records...</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-3">
            <CreditCard className="w-12 h-12 text-teal/30 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-charcoal">No payments found</h3>
            <p className="text-sm text-text-secondary">
              {searchQuery || filterStatus !== 'ALL'
                ? 'Try adjusting your search query or status filter.'
                : 'No client payments have been submitted yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPayments.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl p-5 sm:p-6 shadow-soft border border-teal/10 hover:border-teal/30 transition-all flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6"
              >
                {/* Left: Payment Info */}
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      p.status === 'CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : p.status === 'PENDING_CONFIRMATION'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {p.status === 'CONFIRMED' && <CheckCircle2 className="w-3 h-3 mr-1" />}
                      {p.status === 'PENDING_CONFIRMATION' && <Clock className="w-3 h-3 mr-1" />}
                      {p.status === 'REJECTED' && <XCircle className="w-3 h-3 mr-1" />}
                      {p.status.replace('_', ' ')}
                    </span>

                    <span className="font-serif text-2xl font-bold text-teal">
                      ₱{p.amount.toLocaleString()}
                    </span>

                    <span className="text-xs px-2.5 py-1 rounded-lg bg-teal/10 text-teal font-semibold">
                      {p.method}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-2 gap-x-4 text-xs text-text-secondary">
                    <div>
                      <strong className="text-charcoal">Ref Number:</strong>{' '}
                      <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded text-charcoal">
                        {p.referenceNumber}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <Calendar className="w-3.5 h-3.5 text-teal shrink-0" />
                      <span>Submitted: {new Date(p.createdAt).toLocaleString()}</span>
                    </div>

                    <div>
                      <strong className="text-charcoal">Event:</strong>{' '}
                      {p.booking.package?.name || 'Custom'} ({p.booking.eventType}) on {p.booking.eventDate}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs border-t border-gray-100">
                    <span className="font-semibold text-charcoal">
                      Client: {p.booking.client.firstName} {p.booking.client.lastName}
                    </span>
                    <a href={`tel:${p.booking.client.phone}`} className="text-teal hover:underline flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {p.booking.client.phone}
                    </a>
                    <a href={`mailto:${p.booking.client.email}`} className="text-text-secondary hover:underline flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {p.booking.client.email}
                    </a>
                  </div>

                  {p.rejectionReason && (
                    <p className="text-xs text-red-600 font-medium bg-red-50 p-2.5 rounded-xl border border-red-200">
                      Rejection Note: {p.rejectionReason}
                    </p>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4 shrink-0 w-full lg:w-auto border-t lg:border-t-0 pt-4 lg:pt-0">
                  <div className="text-left lg:text-right text-xs text-text-secondary">
                    <p>Booking Balance:</p>
                    <p className="font-semibold text-charcoal">
                      ₱{(p.booking.remainingBalance || 0).toLocaleString()} remaining
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {p.status === 'PENDING_CONFIRMATION' && (
                      <>
                        <button
                          onClick={() => handleConfirm(p.id)}
                          disabled={actionLoading === p.id}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-all shadow-soft flex items-center space-x-1.5 disabled:opacity-50"
                        >
                          <Check className="w-4 h-4" />
                          <span>Confirm Payment</span>
                        </button>
                        <button
                          onClick={() => handleOpenReject(p.id)}
                          disabled={actionLoading === p.id}
                          className="px-4 py-2.5 rounded-xl bg-white border border-red-300 text-red-600 hover:bg-red-50 font-semibold text-xs transition-all flex items-center space-x-1.5 disabled:opacity-50"
                        >
                          <X className="w-4 h-4" />
                          <span>Decline</span>
                        </button>
                      </>
                    )}

                    <Link
                      href={`/owner/bookings/${p.booking.id}`}
                      className="px-4 py-2.5 rounded-xl bg-teal/10 text-teal hover:bg-teal hover:text-white font-semibold text-xs transition-all ml-auto sm:ml-0"
                    >
                      View Booking File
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
                Decline Payment Receipt
              </h3>
              <button
                onClick={() => setRejectModalOpen(false)}
                className="text-charcoal/40 hover:text-charcoal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              Please specify why this payment receipt is being declined. The client will receive this reason in their notifications.
            </p>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Reason for Rejection *
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Reference number not found in bank statement, incorrect amount, etc."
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
