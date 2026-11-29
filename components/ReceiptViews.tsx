'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, FileText, Loader2, Printer } from 'lucide-react'
import { EmptyState } from './PortalShell'

interface ReceiptRow {
  id: string
  receiptNumber: string
  amount: number
  remainingBalance: number
  issuedAt: string
  payment?: { method: string; referenceNumber?: string | null; kind: string } | null
  booking: { id: string; eventDate: string; eventType: string; package?: { name: string } | null; client: { firstName: string; lastName: string; email: string } }
}

function pesos(amount: number | null | undefined) { return `₱${Number(amount || 0).toLocaleString()}` }

export function ReceiptList({ role }: { role: 'MASTER_ADMIN' | 'CLIENT' }) {
  const [receipts, setReceipts] = useState<ReceiptRow[] | null>(null)
  const base = role === 'CLIENT' ? '/client' : '/owner'
  useEffect(() => { fetch('/api/receipts', { cache: 'no-store' }).then((r) => r.json()).then((data) => setReceipts(data.receipts || [])).catch(() => setReceipts([])) }, [])
  if (!receipts) return <div className="flex justify-center rounded-2xl bg-white p-12"><Loader2 className="animate-spin text-teal" /></div>
  if (!receipts.length) return <EmptyState title="No receipts yet" message="Every confirmed payment automatically generates an official receipt here." />
  return <div className="overflow-hidden rounded-2xl border border-teal/10 bg-white shadow-soft"><div className="divide-y divide-teal/5">{receipts.map((receipt) => <Link key={receipt.id} href={`${base}/receipts/${receipt.id}`} className="flex flex-col gap-2 px-5 py-4 hover:bg-background sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0"><p className="font-mono text-sm font-bold text-teal">{receipt.receiptNumber}</p><p className="mt-1 truncate text-sm font-semibold">{receipt.booking.client.firstName} {receipt.booking.client.lastName} · {receipt.booking.package?.name || 'Custom event'} · {receipt.booking.eventDate}</p><p className="text-xs text-text-secondary">{receipt.payment?.kind === 'CANCELLATION_FEE' ? 'Cancellation compensation' : 'Event payment'} · {receipt.payment?.method || '—'}{receipt.payment?.referenceNumber ? ` · Ref ${receipt.payment.referenceNumber}` : ''}</p></div>
    <div className="text-right"><p className="font-serif text-xl font-bold">{pesos(receipt.amount)}</p><p className="text-[11px] text-text-secondary">{new Date(receipt.issuedAt).toLocaleDateString()}</p></div>
  </Link>)}</div></div>
}

export function ReceiptDetail() {
  const { id } = useParams<{ id: string }>()
  const [receipt, setReceipt] = useState<(ReceiptRow & { booking: ReceiptRow['booking'] & { venue: string; amountPaid: number }; payment?: ReceiptRow['payment'] & { confirmedAt?: string | null } }) | null>(null)
  const [error, setError] = useState('')
  const base = typeof window !== 'undefined' && window.location.pathname.startsWith('/owner') ? '/owner' : '/client'
  useEffect(() => { fetch(`/api/receipts/${id}`, { cache: 'no-store' }).then(async (r) => { const data = await r.json(); if (!r.ok) throw new Error(data.error); setReceipt(data.receipt) }).catch((err) => setError(err.message)) }, [id])
  if (error) return <div className="rounded-2xl border border-coral/20 bg-white p-8 text-center text-sm text-coral">{error}</div>
  if (!receipt) return <div className="flex justify-center rounded-2xl bg-white p-12"><Loader2 className="animate-spin text-teal" /></div>
  const rows: Array<[string, string]> = [
    ['Receipt number', receipt.receiptNumber],
    ['Issued', new Date(receipt.issuedAt).toLocaleString()],
    ['Client', `${receipt.booking.client.firstName} ${receipt.booking.client.lastName}`],
    ['Client email', receipt.booking.client.email],
    ['Event', `${receipt.booking.package?.name || 'Custom event'} · ${receipt.booking.eventType}`],
    ['Event date', receipt.booking.eventDate],
    ['Venue', receipt.booking.venue || '—'],
    ['Payment for', receipt.payment?.kind === 'CANCELLATION_FEE' ? 'Cancellation compensation' : 'Event payment'],
    ['Payment method', receipt.payment?.method || '—'],
    ['Payment reference', receipt.payment?.referenceNumber || '—'],
    ['Amount received', pesos(receipt.amount)],
    ['Remaining event balance', receipt.payment?.kind === 'CANCELLATION_FEE' ? 'Not applicable' : pesos(receipt.remainingBalance)],
  ]
  return <div className="mx-auto max-w-2xl">
    <div className="mb-4 flex items-center justify-between print:hidden">
      <Link href={`${base}/receipts`} className="flex items-center gap-1.5 text-sm font-medium text-text-secondary hover:text-teal"><ArrowLeft className="h-4 w-4" />All receipts</Link>
      <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-white"><Printer className="h-4 w-4" />Print / save as PDF</button>
    </div>
    <article className="rounded-2xl border border-teal/15 bg-white p-6 shadow-soft sm:p-10 print:border-0 print:shadow-none">
      <header className="flex flex-col items-center border-b border-teal/15 pb-6 text-center"><FileText className="h-8 w-8 text-teal" /><h1 className="mt-2 font-serif text-3xl font-bold">Official Receipt</h1><p className="mt-1 text-xs text-text-secondary">eventguru · E.L.A. Wedding &amp; Event Decors · Bacolod City</p></header>
      <dl className="mt-6 divide-y divide-teal/5">{rows.map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-2.5 text-sm"><dt className="text-text-secondary">{label}</dt><dd className="text-right font-semibold text-charcoal">{value}</dd></div>)}</dl>
      <p className="mt-6 border-t border-teal/15 pt-4 text-center text-[11px] leading-relaxed text-text-secondary">Thank you for trusting eventguru. This receipt was generated automatically when Mr. E confirmed the payment.</p>
    </article>
  </div>
}
