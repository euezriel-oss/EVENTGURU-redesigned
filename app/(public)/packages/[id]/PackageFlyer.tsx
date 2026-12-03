'use client'

import { useState } from 'react'
import { EditorialImage } from '@/components/EditorialImage'
import { Expand } from 'lucide-react'
import { Dialog } from '@/components/Dialog'

export function PackageFlyer({ packageName, url }: { packageName: string; url: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-teal/25 px-4 py-2.5 text-sm font-semibold text-teal transition-colors hover:bg-teal/5">
        <Expand className="h-4 w-4" aria-hidden="true" />View package flyer
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={`${packageName} package flyer`} wide>
        <div className="relative h-[70dvh] min-h-72 w-full overflow-hidden rounded-xl bg-background">
          <EditorialImage src={url} alt={`${packageName} package flyer with inclusions and event details`} fill className="object-contain" sizes="(max-width: 768px) 90vw, 768px" />
        </div>
      </Dialog>
    </>
  )
}
