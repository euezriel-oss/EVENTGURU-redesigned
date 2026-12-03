'use client'

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { Dialog } from './Dialog'

export type ToastTone = 'success' | 'error' | 'info'
export interface ConfirmOptions {
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
}
interface ToastMessage { id: number; message: string; tone: ToastTone }
interface FeedbackContextValue {
  toast: (message: string, tone?: ToastTone) => void
  confirm: (options: ConfirmOptions) => Promise<boolean>
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null)

export function useFeedback(): FeedbackContextValue {
  const context = useContext(FeedbackContext)
  if (!context) throw new Error('useFeedback must be used inside FeedbackProvider')
  return context
}

function ToastItem({ toast, onDone }: { toast: ToastMessage; onDone: (id: number) => void }) {
  const [paused, setPaused] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const duration = toast.tone === 'error' ? 8000 : 5000

  const dismiss = useCallback(() => {
    if (leaving) return
    setLeaving(true)
    window.setTimeout(() => onDone(toast.id), 160)
  }, [leaving, onDone, toast.id])

  useEffect(() => {
    if (paused || leaving) return
    const timer = window.setTimeout(dismiss, duration)
    return () => window.clearTimeout(timer)
  }, [dismiss, duration, leaving, paused])

  const Icon = toast.tone === 'success' ? CheckCircle2 : toast.tone === 'error' ? AlertCircle : Info
  return (
    <div
      role={toast.tone === 'error' ? 'alert' : 'status'}
      aria-atomic="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`pointer-events-auto flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-soft-hover ${leaving ? 'toast-exit' : 'toast-enter'} ${toast.tone === 'error' ? 'border-coral/30' : toast.tone === 'success' ? 'border-sage/30' : 'border-teal/25'}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${toast.tone === 'error' ? 'text-coral' : toast.tone === 'success' ? 'text-sage' : 'text-teal'}`} aria-hidden="true" />
      <p className="flex-1 text-sm font-medium leading-relaxed text-charcoal">{toast.message}</p>
      <button type="button" onClick={dismiss} className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-text-secondary hover:bg-background hover:text-charcoal" aria-label="Dismiss notification">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [confirmation, setConfirmation] = useState<ConfirmOptions | null>(null)
  const nextId = useRef(0)
  const resolver = useRef<((value: boolean) => void) | null>(null)

  const toast = useCallback((message: string, tone: ToastTone = 'success') => {
    nextId.current += 1
    const id = nextId.current
    setToasts((current) => [...current.slice(-3), { id, message, tone }])
  }, [])
  const removeToast = useCallback((id: number) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])
  const confirm = useCallback((options: ConfirmOptions) => new Promise<boolean>((resolve) => {
    resolver.current?.(false)
    resolver.current = resolve
    setConfirmation(options)
  }), [])
  const answer = useCallback((value: boolean) => {
    resolver.current?.(value)
    resolver.current = null
    setConfirmation(null)
  }, [])
  const value = useMemo(() => ({ toast, confirm }), [toast, confirm])

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div role="region" className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col gap-3 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-full sm:max-w-sm" aria-label="Notifications">
        {toasts.map((item) => <ToastItem key={item.id} toast={item} onDone={removeToast} />)}
      </div>
      <Dialog
        open={Boolean(confirmation)}
        onClose={() => answer(false)}
        title={confirmation?.title || ''}
        description={confirmation?.description}
        footer={confirmation && <>
          <button type="button" onClick={() => answer(false)} className="min-h-11 rounded-xl border border-teal/20 px-5 py-2.5 text-sm font-semibold text-charcoal hover:bg-background">{confirmation.cancelLabel || 'Keep it'}</button>
          <button type="button" onClick={() => answer(true)} className={`min-h-11 rounded-xl px-5 py-2.5 text-sm font-semibold text-white ${confirmation.destructive ? 'bg-coral hover:bg-coral/90' : 'bg-teal hover:bg-teal/90'}`}>{confirmation.confirmLabel || 'Continue'}</button>
        </>}
      >
        <p className="sr-only">Choose an action to continue.</p>
      </Dialog>
    </FeedbackContext.Provider>
  )
}
