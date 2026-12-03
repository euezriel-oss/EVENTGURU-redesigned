import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">404 · Page not found</p>
      <h1 className="mt-4 font-serif text-4xl font-bold sm:text-5xl">This page isn’t part of the celebration</h1>
      <p className="mt-4 leading-relaxed text-text-secondary">The address may have changed, or the page may no longer be available. You can continue from the homepage or explore the current packages.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal px-6 py-3 text-sm font-semibold text-white hover:bg-teal/90"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Return home</Link>
        <Link href="/packages" className="inline-flex min-h-11 items-center rounded-xl border border-teal/25 px-6 py-3 text-sm font-semibold text-teal hover:bg-teal/5">View packages</Link>
      </div>
    </main>
  )
}
