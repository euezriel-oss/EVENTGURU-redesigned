'use client'

import { useEffect, useRef, useState } from 'react'
import { Dialog } from './Dialog'
import { useFeedback } from './FeedbackProvider'

export function CancelBookingDialog({ bookingId, status, onCancelled }: {
  bookingId: string
  status: 'PENDING' | 'APPROVED'
  onCancelled: (status: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [fee, setFee] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const keepRef = useRef<HTMLButtonElement>(null)
  const { toast } = useFeedback()
  const isPending = status === 'PENDING'

  useEffect(() => {
    if (!open || fee !== null) return
    fetch('/api/settings/public')
      .then((response) => response.json())
      .then((data) => setFee(data.values?.cancellationFee ?? 2000))
      .catch(() => setFee(2000))
  }, [open, fee])

  const cancelBooking = async () => {
    setSubmitting(true)
    setError(null)
    try {
      const response = await fetch(`/api/bookings/${bookingId}/cancel`, { method: 'POST' })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'We could not cancel this request. Please try again.')
      onCancelled(data.booking?.status || (isPending ? 'CANCELLED' : 'CANCELLED_WITH_FEE'))
      setOpen(false)
      toast(isPending ? 'Your request was withdrawn.' : 'Your cancellation was sent to Mr. E.')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'We could not cancel this request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button type="button" onClick={() => { setError(null); setOpen(true) }} className="min-h-11 rounded-xl border border-coral/40 px-4 py-2.5 text-sm font-semibold text-coral transition-colors hover:bg-coral/5 disabled:opacity-50">
        {isPending ? 'Withdraw request' : 'Cancel event'}
      </button>
      <Dialog
        open={open}
        onClose={() => { if (!submitting) setOpen(false) }}
        title={isPending ? 'Withdraw this request?' : 'Cancel this event?'}
        description="No payment is taken now, and Mr. E is notified right away."
        initialFocusRef={keepRef}
        footer={<>
          <button ref={keepRef} type="button" onClick={() => setOpen(false)} disabled={submitting} className="min-h-11 rounded-xl border border-teal/20 px-5 py-2.5 text-sm font-semibold text-charcoal hover:bg-background disabled:opacity-50">Keep booking</button>
          <button type="button" onClick={cancelBooking} disabled={submitting} className="min-h-11 rounded-xl bg-coral px-5 py-2.5 text-sm font-semibold text-white hover:bg-coral/90 disabled:opacity-50">{submitting ? 'Sending to Mr. E…' : isPending ? 'Withdraw request' : 'Cancel event'}</button>
        </>}
      >
        <div className="space-y-4 text-sm leading-relaxed text-ink-body">
          <div className="rounded-xl bg-background p-4">
            <h3 className="font-serif text-lg font-bold text-charcoal">{isPending ? 'Withdrawal is free' : 'Cancellation compensation'}</h3>
            <p className="mt-1">{isPending
              ? 'A pending request has not reserved a date yet, so withdrawing it has no charge.'
              : fee === null
                ? 'Cancelling an approved event may involve compensation. The exact amount is shown on the payment page once Mr. E records it.'
                : `Cancelling an approved event records ₱${fee.toLocaleString()} compensation. Mr. E may waive it with a written reason.`}</p>
          </div>
          <p>Changing your mind is okay. Mr. E can help you reschedule or discuss the details first.</p>
          {error && <p role="alert" className="rounded-xl bg-coral/10 p-3 text-sm text-coral">{error}</p>}
        </div>
      </Dialog>
    </>
  )
}
