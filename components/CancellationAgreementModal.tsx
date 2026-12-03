'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { Dialog } from './Dialog'

export function CancellationAgreementModal({ accepted, onAccept, error }: { accepted: boolean; onAccept: () => void; error?: string }) {
  const [open, setOpen] = useState(false)
  const [fee, setFee] = useState(2000)
  const [version, setVersion] = useState('')
  const acceptRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    fetch('/api/settings/public')
      .then((response) => response.json())
      .then((data) => {
        setFee(data.values?.cancellationFee ?? 2000)
        setVersion(data.values?.agreementVersion || '')
      })
      .catch(() => {})
  }, [])

  return (
    <>
      <div className={`rounded-xl border p-4 ${error ? 'border-coral bg-coral/5' : accepted ? 'border-emerald-300 bg-emerald-50' : 'border-teal/20 bg-background'}`}>
        <button type="button" onClick={() => setOpen(true)} className="min-h-11 font-semibold text-teal underline underline-offset-4">Read the cancellation agreement{version ? ` (${version})` : ''}</button>
        <div className="mt-2 flex items-start gap-3">
          <input
            id="cancellation-agreement-checkbox"
            type="checkbox"
            checked={accepted}
            disabled={accepted}
            onChange={() => { if (!accepted) setOpen(true) }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'cancellation-agreement-error' : undefined}
            className="mt-1 h-5 w-5 shrink-0 accent-teal"
          />
          <label htmlFor="cancellation-agreement-checkbox" className="cursor-pointer text-sm leading-relaxed">I have read and accept the cancellation agreement. I understand that pending requests do not reserve a date.</label>
        </div>
        {error && <p id="cancellation-agreement-error" role="alert" className="mt-2 text-sm text-coral">{error}</p>}
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Planning with peace of mind"
        description={version ? `Cancellation agreement ${version}` : 'Cancellation agreement'}
        initialFocusRef={acceptRef}
        footer={<button ref={acceptRef} type="button" onClick={() => { onAccept(); setOpen(false) }} disabled={accepted} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white hover:bg-teal/90 disabled:bg-emerald-700 sm:w-auto"><Check className="h-5 w-5" aria-hidden="true" />{accepted ? 'Agreement accepted' : 'I understand and accept'}</button>}
      >
        <div className="space-y-4 text-sm leading-relaxed text-ink-body">
          <p>Your request is sent to Mr. E for review. It becomes a confirmed event only when you receive an approval. Other clients may request the same date while requests are pending.</p>
          <div className="rounded-xl bg-background p-4"><h3 className="font-serif text-lg font-bold text-charcoal">If you cancel a pending request</h3><p className="mt-1">There is no cancellation compensation.</p></div>
          <div className="rounded-xl bg-background p-4"><h3 className="font-serif text-lg font-bold text-charcoal">If you cancel an approved event</h3><p className="mt-1">Cancellation compensation of <strong className="text-charcoal">₱{fee.toLocaleString()}</strong> applies. Submit proof through the payment page if you choose to pay it. Mr. E may waive this compensation with a written reason.</p></div>
          <p>The agreed event total, down payment, and any additional services will be confirmed directly with Mr. E. No package total is calculated or charged by submitting this form.</p>
        </div>
      </Dialog>
    </>
  )
}
