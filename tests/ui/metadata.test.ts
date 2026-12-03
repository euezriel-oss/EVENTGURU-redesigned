import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const publicMetadataFiles = [
  'app/(public)/page.tsx',
  'app/(public)/about/page.tsx',
  'app/(public)/contact/page.tsx',
  'app/(public)/gallery/page.tsx',
  'app/(public)/packages/page.tsx',
  'app/(public)/packages/[id]/page.tsx',
  'app/login/layout.tsx',
  'app/register/layout.tsx',
]

describe('public metadata', () => {
  it.each(publicMetadataFiles)('%s leaves title branding to the root layout', (file) => {
    const source = readFileSync(resolve(process.cwd(), file), 'utf8')
    const brandedTitles = source
      .split('\n')
      .filter((line) => /^\s*title:/.test(line) && line.includes('eventguru'))
    expect(brandedTitles).toEqual([])
  })
})
