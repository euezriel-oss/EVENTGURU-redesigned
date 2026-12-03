'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('Page render failed', error)
  }, [error])

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <AlertCircle className="h-10 w-10 text-coral" aria-hidden="true" />
      <h1 className="mt-5 font-serif text-4xl font-bold">We couldn’t load this page</h1>
      <p className="mt-4 leading-relaxed text-text-secondary">Your booking and payment records have not been changed. Try loading the page again, or return to the homepage.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="min-h-11 rounded-xl bg-teal px-6 py-3 text-sm font-semibold text-white hover:bg-teal/90">Try again</button>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-xl border border-teal/25 px-6 py-3 text-sm font-semibold text-teal hover:bg-teal/5">Return home</Link>
      </div>
    </main>
  )
}
