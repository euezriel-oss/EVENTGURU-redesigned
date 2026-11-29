'use client'

import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'

export function CancellationAgreementModal({ accepted, onAccept }: { accepted: boolean; onAccept: () => void }) {
  const [open, setOpen] = useState(false)
  const [fee, setFee] = useState(2000)
  const [version, setVersion] = useState('')
  useEffect(() => { fetch('/api/settings/public').then((r) => r.json()).then((d) => { setFee(d.values?.cancellationFee ?? 2000); setVersion(d.values?.agreementVersion || '') }).catch(() => {}) }, [])
  useEffect(() => {
    if (!open) return
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', close)
    return () => document.removeEventListener('keydown', close)
  }, [open])

  return <>
    <div className={`rounded-xl border p-4 ${accepted ? 'border-emerald-300 bg-emerald-50' : 'border-teal/20 bg-background'}`}>
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input type="checkbox" checked={accepted} onChange={() => accepted ? undefined : setOpen(true)} className="mt-1 h-4 w-4 accent-teal" />
        <span>I have read and accept the <button type="button" onClick={(e) => { e.preventDefault(); setOpen(true) }} className="font-semibold text-teal underline">cancellation agreement</button>. I understand that pending requests do not reserve a date.</span>
      </label>
    </div>
    {open && <div className="fixed inset-0 z-[70] flex items-end justify-center bg-charcoal/40 p-0 backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="agreement-title" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-teal">Agreement {version}</p><h2 id="agreement-title" className="mt-1 font-serif text-3xl font-bold">Planning with peace of mind</h2></div><button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-background" aria-label="Close agreement"><X /></button></div>
        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#526061]">
          <p>Your request is sent to Mr. E for review. It becomes a confirmed event only when you receive an approval. Other pending requests may request the same date.</p>
          <div className="rounded-xl bg-background p-4"><h3 className="font-serif text-lg font-bold text-charcoal">If you cancel a pending request</h3><p className="mt-1">There is no cancellation compensation.</p></div>
          <div className="rounded-xl bg-background p-4"><h3 className="font-serif text-lg font-bold text-charcoal">If you cancel an approved event</h3><p className="mt-1">Cancellation compensation of <strong className="text-charcoal">₱{fee.toLocaleString()}</strong> applies. Submit proof through the payment page if you choose to pay it. Mr. E may waive this compensation with a written reason.</p></div>
          <p>The agreed event total, down payment, and any additional services will be confirmed directly with Mr. E. No package total is calculated or charged by submitting this form.</p>
        </div>
        <button onClick={() => { onAccept(); setOpen(false) }} disabled={accepted} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-5 py-3.5 font-semibold text-white disabled:bg-emerald-700"><Check className="h-5 w-5" />{accepted ? 'Agreement accepted' : 'I understand and accept'}</button>
      </div>
    </div>}
  </>
}
