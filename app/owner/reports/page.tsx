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
  FileSpreadsheet,
  BarChart2,
  PieChart,
  Download,
  CalendarDays,
  CreditCard,
  DollarSign,
  Package,
  List,
} from 'lucide-react'

interface ReportSummary {
  totalBookings?: number
  pendingCount?: number
  approvedCount?: number
  completedCount?: number
  rejectedCount?: number
  cancelledCount?: number
  totalRevenue?: number
  totalCollected?: number
  totalOutstanding?: number
  totalPayments?: number
  confirmedCount?: number
  totalConfirmedAmount?: number
  totalPendingAmount?: number
  totalConfirmedEvents?: number
  totalScheduledRevenue?: number
  monthlyBreakdown?: Array<{
    month: string
    count: number
    revenue: number
  }>
}

interface ReportDataItem {
  id: string
  ref: string
  clientName: string
  clientEmail?: string
  clientPhone?: string
  packageName: string
  eventType?: string
  eventDate?: string
  venue?: string
  guestCount?: number
  status?: string
  totalPrice?: number | null
  amount?: number
  amountPaid?: number
  remainingBalance?: number | null
  createdAt?: string
  bookingRef?: string
  method?: string
  rejectionReason?: string
}

type ReportType = 'bookings' | 'payments' | 'schedule'

export default function OwnerReportsPage() {
  const [reportType, setReportType] = useState<ReportType>('bookings')
  const [dateFrom, setDateFrom] = useState<string>('')
  const [dateTo, setDateTo] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const [data, setData] = useState<ReportDataItem[]>([])
  const [exporting, setExporting] = useState(false)

  const fetchReport = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('type', reportType)
      if (dateFrom) params.append('from', dateFrom)
      if (dateTo) params.append('to', dateTo)

      const res = await fetch(`/api/reports?${params.toString()}`)
      const result = await res.json()
      setSummary(result.summary)
      setData(result.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReport()
  }, [reportType])

  const handleDateFilter = () => {
    fetchReport()
  }

  const exportToCSV = () => {
    setExporting(true)
    try {
      let csvContent = ''
      let headers: string[] = []

      if (reportType === 'bookings') {
        headers = [
          'Ref',
          'Client',
          'Email',
          'Phone',
          'Package',
          'Event Type',
          'Event Date',
          'Venue',
          'Guests',
          'Status',
          'Total Price',
          'Paid',
          'Balance',
          'Created At',
        ]
        csvContent = headers.join(',') + '\n'

        data.forEach((item) => {
          const row = [
            item.ref,
            item.clientName,
            item.clientEmail || '',
            item.clientPhone || '',
            item.packageName,
            item.eventType || '',
            item.eventDate || '',
            item.venue || '',
            item.guestCount || '',
            item.status || '',
            item.totalPrice || '',
            item.amountPaid || '',
            item.remainingBalance || '',
            item.createdAt || '',
          ]
          csvContent += row.map((val) => `"${val}"`).join(',') + '\n'
        })
      } else if (reportType === 'payments') {
        headers = [
          'Ref',
          'Client',
          'Email',
          'Package',
          'Booking Ref',
          'Amount',
          'Method',
          'Status',
          'Rejection Reason',
          'Created At',
        ]
        csvContent = headers.join(',') + '\n'

        data.forEach((item) => {
          const row = [
            item.ref,
            item.clientName,
            item.clientEmail || '',
            item.packageName,
            item.bookingRef || '',
            item.amount || '',
            item.method || '',
            item.status || '',
            item.rejectionReason || '',
            item.createdAt || '',
          ]
          csvContent += row.map((val) => `"${val}"`).join(',') + '\n'
        })
      } else if (reportType === 'schedule') {
        headers = [
          'Ref',
          'Client',
          'Phone',
          'Package',
          'Event Type',
          'Event Date',
          'Venue',
          'Guests',
          'Status',
          'Total Price',
        ]
        csvContent = headers.join(',') + '\n'

        data.forEach((item) => {
          const row = [
            item.ref,
            item.clientName,
            item.clientPhone || '',
            item.packageName,
            item.eventType || '',
            item.eventDate || '',
            item.venue || '',
            item.guestCount || '',
            item.status || '',
            item.totalPrice || '',
          ]
          csvContent += row.map((val) => `"${val}"`).join(',') + '\n'
        })
      }

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.setAttribute('href', url)
      link.setAttribute('download', `${reportType}-report-${new Date().toISOString().slice(0, 10)}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('Export error:', err)
    } finally {
      setExporting(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3 mr-1" /> Pending
          </span>
        )
      case 'APPROVED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Approved
          </span>
        )
      case 'REJECTED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" /> Rejected
          </span>
        )
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-teal/15 text-teal">
            <Check className="w-3 h-3 mr-1" /> Completed
          </span>
        )
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
            Cancelled
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
            {status}
          </span>
        )
    }
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Confirmed
          </span>
        )
      case 'PENDING_CONFIRMATION':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3 mr-1" /> Pending
          </span>
        )
      case 'REJECTED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" /> Rejected
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
            {status}
          </span>
        )
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={{ email: 'e.eventguru@gmail.com', role: 'MASTER_ADMIN', firstName: 'Edson', lastName: 'Azuelo' }} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        {/* Header */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <BarChart2 className="w-4 h-4" />
              <span>REPORTING & ANALYTICS</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Business Reports
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Track performance, monitor finances, and analyze event scheduling.
            </p>
          </div>

          <button
            onClick={exportToCSV}
            disabled={exporting || loading}
            className="px-4 py-2 rounded-xl bg-teal text-white hover:bg-teal/90 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-soft disabled:opacity-50"
          >
            {exporting ? (
              <Loader className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>Export CSV</span>
          </button>
        </div>

        {/* Report Type Selector */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-teal/10 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 md:pb-0">
            {[
              { type: 'bookings', label: 'Bookings', icon: CalendarDays },
              { type: 'payments', label: 'Payments', icon: CreditCard },
              { type: 'schedule', label: 'Schedule', icon: Calendar },
            ].map((item) => (
              <button
                key={item.type}
                onClick={() => setReportType(item.type as ReportType)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center space-x-1.5 ${
                  reportType === item.type
                    ? 'bg-teal text-white shadow-soft'
                    : 'bg-background hover:bg-teal/10 text-charcoal'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center space-x-2">
              <label className="text-xs font-semibold text-charcoal">From:</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>

            <div className="flex items-center space-x-2">
              <label className="text-xs font-semibold text-charcoal">To:</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </div>

            <button
              onClick={handleDateFilter}
              className="px-3 py-1.5 rounded-xl bg-teal text-white hover:bg-teal/90 text-xs font-semibold transition-all shadow-soft"
            >
              Apply Dates
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
            <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
            <p className="text-charcoal/60 text-sm">Loading report data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {reportType === 'bookings' && summary && (
              <>
                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <CalendarDays className="w-4 h-4" />
                    <span>Total Bookings</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-charcoal">
                    {summary.totalBookings}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <DollarSign className="w-4 h-4" />
                    <span>Total Revenue</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-teal">
                    ₱{summary.totalRevenue?.toLocaleString()}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <CreditCard className="w-4 h-4" />
                    <span>Collected</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-emerald-700">
                    ₱{summary.totalCollected?.toLocaleString()}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <AlertCircle className="w-4 h-4" />
                    <span>Outstanding</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-amber-700">
                    ₱{summary.totalOutstanding?.toLocaleString()}
                  </p>
                </div>
              </>
            )}

            {reportType === 'payments' && summary && (
              <>
                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <CreditCard className="w-4 h-4" />
                    <span>Total Payments</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-charcoal">
                    {summary.totalPayments}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmed</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-emerald-700">
                    ₱{summary.totalConfirmedAmount?.toLocaleString()}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <Clock className="w-4 h-4" />
                    <span>Pending</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-amber-700">
                    ₱{summary.totalPendingAmount?.toLocaleString()}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <XCircle className="w-4 h-4" />
                    <span>Rejected</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-red-700">
                    {summary.rejectedCount}
                  </p>
                </div>
              </>
            )}

            {reportType === 'schedule' && summary && (
              <>
                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <Calendar className="w-4 h-4" />
                    <span>Confirmed Events</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-charcoal">
                    {summary.totalConfirmedEvents}
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10">
                  <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                    <DollarSign className="w-4 h-4" />
                    <span>Scheduled Revenue</span>
                  </div>
                  <p className="font-serif text-2xl font-bold text-teal">
                    ₱{summary.totalScheduledRevenue?.toLocaleString()}
                  </p>
                </div>

                {summary.monthlyBreakdown && summary.monthlyBreakdown.length > 0 && (
                  <div className="bg-white rounded-2xl p-4 shadow-soft border border-teal/10 lg:col-span-2">
                    <div className="flex items-center space-x-2 text-xs text-text-secondary mb-1">
                      <BarChart2 className="w-4 h-4" />
                      <span>Monthly Breakdown</span>
                    </div>
                    <div className="overflow-x-auto">
                      <div className="flex space-x-4 py-2">
                        {summary.monthlyBreakdown.map((month) => (
                          <div key={month.month} className="text-center">
                            <p className="text-xs font-semibold text-charcoal">{month.month}</p>
                            <p className="text-sm font-bold text-teal mt-1">
                              {month.count} events
                            </p>
                            <p className="text-xs text-text-secondary mt-0.5">
                              ₱{month.revenue.toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Report Data Table */}
        {loading ? null : data.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10 space-y-3">
            <FileSpreadsheet className="w-12 h-12 text-teal/30 mx-auto" />
            <h3 className="font-serif text-xl font-bold text-charcoal">No data found</h3>
            <p className="text-sm text-text-secondary">
              Adjust your date range or try a different report type.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-soft border border-teal/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-background">
                  <tr>
                    {reportType === 'bookings' && (
                      <>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Ref</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Client</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Package</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Event</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">Paid</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">Balance</th>
                      </>
                    )}

                    {reportType === 'payments' && (
                      <>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Ref</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Client</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Package</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Booking</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Method</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Date</th>
                      </>
                    )}

                    {reportType === 'schedule' && (
                      <>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Ref</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Client</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Package</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Event</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Venue</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Guests</th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">Total</th>
                      </>
                    )}
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-100">
                  {data.map((item) => (
                    <tr key={item.id} className="hover:bg-background/50">
                      {reportType === 'bookings' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.ref}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            <div className="font-medium">{item.clientName}</div>
                            <div className="text-xs text-text-secondary">
                              {item.clientEmail}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.packageName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.eventType}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.eventDate}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {getStatusBadge(item.status || '')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal text-right">
                            {item.totalPrice ? `₱${item.totalPrice.toLocaleString()}` : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal text-right">
                            ₱{item.amountPaid?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal text-right">
                            ₱{(item.remainingBalance || 0).toLocaleString()}
                          </td>
                        </>
                      )}

                      {reportType === 'payments' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.ref}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            <div className="font-medium">{item.clientName}</div>
                            <div className="text-xs text-text-secondary">
                              {item.clientEmail}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.packageName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.bookingRef}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.method}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {getPaymentStatusBadge(item.status || '')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal text-right">
                            ₱{item.amount?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.createdAt?.slice(0, 10)}
                          </td>
                        </>
                      )}

                      {reportType === 'schedule' && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.ref}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            <div className="font-medium">{item.clientName}</div>
                            <div className="text-xs text-text-secondary">
                              {item.clientPhone}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.packageName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.eventType}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.eventDate}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.venue}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {item.guestCount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal">
                            {getStatusBadge(item.status || '')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal text-right">
                            {item.totalPrice ? `₱${item.totalPrice.toLocaleString()}` : 'N/A'}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
