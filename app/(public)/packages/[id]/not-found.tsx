import Link from 'next/link'

export default function PackageNotFound() {
  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <h1 className="font-serif text-4xl font-bold">Package not found</h1>
      <p className="mt-3 text-sm text-text-secondary">This package may have been retired. Explore the current collection instead.</p>
      <Link href="/packages" className="mt-6 rounded-xl bg-teal px-6 py-3 text-sm font-semibold text-white">Back to packages</Link>
    </main>
  )
}
