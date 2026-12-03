import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const interactivePages = [
  'app/owner/bookings/[id]/page.tsx',
  'app/owner/bookings/page.tsx',
  'app/owner/inventory/page.tsx',
  'app/owner/packages/page.tsx',
  'app/owner/payments/page.tsx',
  'app/owner/preparation/page.tsx',
  'app/owner/settings/page.tsx',
  'components/SubAdminManager.tsx',
]

describe('shared portal feedback', () => {
  it.each(interactivePages)('%s does not use blocking native browser dialogs', (file) => {
    const source = readFileSync(resolve(process.cwd(), file), 'utf8')
    expect(source).not.toMatch(/(?:window\.)?(?:alert|confirm)\s*\(/)
  })
})
