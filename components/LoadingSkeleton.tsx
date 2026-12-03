export function LoadingSkeleton({ portal = false }: { portal?: boolean }) {
  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading page">
      <span className="sr-only" role="status">Loading…</span>
      <div className="animate-pulse motion-reduce:animate-none" aria-hidden="true">
        <div className="h-4 w-32 rounded bg-teal/10" />
        <div className="mt-5 h-10 max-w-md rounded bg-teal/10" />
        <div className="mt-3 h-4 max-w-xl rounded bg-teal/10" />
        {portal ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-32 rounded-2xl border border-teal/10 bg-white" />)}
          </div>
        ) : (
          <div className="mt-10 h-72 rounded-3xl bg-teal/5" />
        )}
        <div className="mt-8 space-y-4 rounded-2xl border border-teal/10 bg-white p-6">
          <div className="h-5 w-48 rounded bg-teal/10" />
          <div className="h-4 rounded bg-teal/5" />
          <div className="h-4 w-4/5 rounded bg-teal/5" />
          <div className="h-4 w-3/5 rounded bg-teal/5" />
        </div>
      </div>
    </main>
  )
}
