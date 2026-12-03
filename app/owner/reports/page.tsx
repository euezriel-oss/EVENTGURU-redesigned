'use client'

import React, { useCallback, useEffect, useState } from 'react'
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
  Printer,
} from 'lucide-react'

interface ReportSummary {
  totalBookings?: number
  pendingCount?: number
  approvedCount?: number
  completedCount?: number
  rejectedCount?: number
  cancelledCount?: number
  totalRevenue?: number | null
  totalCollected?: number
  totalOutstanding?: number | null
  totalPayments?: number
  confirmedCount?: number
  totalConfirmedAmount?: number
  totalPendingAmount?: number
  totalConfirmedEvents?: number
  totalScheduledRevenue?: number | null
  weeklyBreakdown?: ScheduleBreakdown[]
  monthlyBreakdown?: ScheduleBreakdown[]
}

interface ScheduleBreakdown {
  period: string
  startDate: string
  endDate: string
  count: number
  revenue: number | null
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

const formatMoney = (value: number | null | undefined) => value === null || value === undefined
  ? 'Not set'
  : `₱${value.toLocaleString()}`

const csvCell = (value: string | number | null | undefined) => `"${String(value ?? '').replace(/"/g, '""')}"`

export default function OwnerReportsPage() {
  const [reportType, setReportType] = useState<ReportType>('bookings')
  const [dateFrom, setDateFrom] = useState<string>('')
  const [dateTo, setDateTo] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<ReportSummary | null>(null)
  const [data, setData] = useState<ReportDataItem[]>([])
  const [exporting, setExporting] = useState(false)

  const fetchReport = useCallback(async () => {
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
  }, [dateFrom, dateTo, reportType])

  useEffect(() => {
    fetchReport()
  }, [fetchReport])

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
            item.guestCount ?? '',
            item.status || '',
            item.totalPrice ?? 'Not set',
            item.amountPaid ?? '',
            item.remainingBalance ?? 'Not set',
            item.createdAt || '',
          ]
          csvContent += row.map(csvCell).join(',') + '\n'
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
            item.amount ?? '',
            item.method || '',
            item.status || '',
            item.rejectionReason || '',
            item.createdAt || '',
          ]
          csvContent += row.map(csvCell).join(',') + '\n'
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
            item.guestCount ?? '',
            item.status || '',
            item.totalPrice ?? 'Not set',
          ]
          csvContent += row.map(csvCell).join(',') + '\n'
        })

        for (const [title, rows] of [
          ['Weekly Breakdown (Monday-Sunday, Asia/Manila)', summary?.weeklyBreakdown || []],
          ['Monthly Breakdown', summary?.monthlyBreakdown || []],
        ] as const) {
          csvContent += `\n${csvCell(title)}\n`
          csvContent += ['Period start', 'Period end', 'Events', 'Agreed total'].map(csvCell).join(',') + '\n'
          rows.forEach((row) => {
            csvContent += [row.startDate, row.endDate, row.count, row.revenue ?? 'Not set'].map(csvCell).join(',') + '\n'
          })
        }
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
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6 print:max-w-none print:space-y-4 print:p-0">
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

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              onClick={() => window.print()}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-teal/25 bg-white text-teal hover:bg-teal/5 text-xs font-semibold flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
            <button
              onClick={exportToCSV}
              disabled={exporting || loading}
              className="px-4 py-2 rounded-xl bg-teal text-white hover:bg-teal/90 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-soft disabled:opacity-50"
            >
              {exporting ? <Loader className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Report Type Selector */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-soft border border-teal/10 flex min-w-0 flex-col md:flex-row gap-4 justify-between items-stretch md:items-center print:hidden">
          <div className="flex max-w-full min-w-0 items-center space-x-2 overflow-x-auto pb-1 md:pb-0" tabIndex={0} role="region" aria-label="Report types">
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

          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="flex min-w-0 items-center gap-2">
              <label htmlFor="report-date-from" className="shrink-0 text-xs font-semibold text-charcoal">From:</label>
              <input
                id="report-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full min-w-0 px-3 py-1.5 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal sm:w-auto"
              />
            </div>

            <div className="flex min-w-0 items-center gap-2">
              <label htmlFor="report-date-to" className="shrink-0 text-xs font-semibold text-charcoal">To:</label>
              <input
                id="report-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full min-w-0 px-3 py-1.5 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal sm:w-auto"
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
                    {formatMoney(summary.totalRevenue)}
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
                    {formatMoney(summary.totalOutstanding)}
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
                    {formatMoney(summary.totalScheduledRevenue)}
                  </p>
                </div>

              </>
            )}
          </div>
        )}

        {!loading && reportType === 'schedule' && summary && (
          <div className="grid gap-4 lg:grid-cols-2 print:grid-cols-2">
            {[
              {
                title: 'Weekly breakdown',
                note: 'Monday–Sunday · Asia/Manila',
                rows: summary.weeklyBreakdown || [],
              },
              {
                title: 'Monthly breakdown',
                note: 'Manila calendar months',
                rows: summary.monthlyBreakdown || [],
              },
            ].map((group) => (
              <section key={group.title} className="rounded-2xl border border-teal/10 bg-white p-4 shadow-soft print:break-inside-avoid print:p-3 print:shadow-none" aria-labelledby={`${group.title.replace(/\s/g, '-')}-title`}>
                <div className="mb-3 flex items-start gap-2">
                  <BarChart2 className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                  <div>
                    <h2 id={`${group.title.replace(/\s/g, '-')}-title`} className="text-sm font-semibold text-charcoal">{group.title}</h2>
                    <p className="mt-0.5 text-xs text-text-secondary">{group.note}</p>
                  </div>
                </div>
                <div className="overflow-x-auto print:overflow-visible" tabIndex={0} role="region" aria-label="Schedule totals; scroll horizontally for more columns">
                  <table className="w-full min-w-96 text-left text-xs print:min-w-0">
                    <thead className="border-b border-teal/10 text-text-secondary">
                      <tr><th scope="col" className="py-2 pr-3 font-semibold">Period</th><th scope="col" className="px-3 py-2 text-right font-semibold">Events</th><th scope="col" className="py-2 pl-3 text-right font-semibold">Agreed total</th></tr>
                    </thead>
                    <tbody className="divide-y divide-teal/5">
                      {group.rows.length === 0 ? <tr><td colSpan={3} className="py-5 text-center text-text-secondary">No events in this date range.</td></tr>
                        : group.rows.map((row) => <tr key={row.startDate}>
                          <th scope="row" className="py-2.5 pr-3 font-medium text-charcoal">{row.period}</th>
                          <td className="px-3 py-2.5 text-right font-semibold text-teal">{row.count}</td>
                          <td className="py-2.5 pl-3 text-right text-charcoal">{formatMoney(row.revenue)}</td>
                        </tr>)}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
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
          <div className="bg-white rounded-2xl shadow-soft border border-teal/10 overflow-hidden print:overflow-visible print:shadow-none">
            <div className="overflow-x-auto print:overflow-visible" tabIndex={0} role="region" aria-label="Report results; scroll horizontally for more columns">
              <table className="min-w-full divide-y divide-gray-100 print:text-[10px]">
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
                            {formatMoney(item.totalPrice)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal text-right">
                            ₱{item.amountPaid?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-charcoal text-right">
                            {formatMoney(item.remainingBalance)}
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
                            {formatMoney(item.totalPrice)}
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

      <div className="print:hidden"><Footer /></div>
    </div>
  )
}
