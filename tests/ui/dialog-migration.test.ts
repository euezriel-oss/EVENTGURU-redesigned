import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const dialogPages = [
  'app/owner/bookings/page.tsx',
  'app/owner/inventory/page.tsx',
  'app/owner/packages/page.tsx',
  'app/owner/payments/page.tsx',
  'app/owner/preparation/page.tsx',
]

describe('shared portal dialogs', () => {
  it.each(dialogPages)('%s uses the accessible shared Dialog instead of an inline overlay', (file) => {
    const source = readFileSync(resolve(process.cwd(), file), 'utf8')
    expect(source).toContain("import { Dialog } from '@/components/Dialog'")
    expect(source).toContain('<Dialog')
    expect(source).not.toContain('fixed inset-0 z-50 bg-charcoal/50')
  })
})
