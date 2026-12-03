#!/usr/bin/env node
/**
 * apply-photos.ts
 *
 * Idempotent script that updates EventPackage.photoUrl by package name
 * in the existing database, without reseeding. The same paths live in
 * prisma/seed.ts, so fresh databases already get them.
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const PACKAGE_PHOTOS: Record<string, string> = {
  Blooms: '/images/gallery/shoes-rings-invitation-white-roses.jpg',
  Sparkle: '/images/gallery/long-banquet-table-tall-florals-candelabra.jpg',
  Radiance: '/images/gallery/couple-on-floral-stage-light-beams.jpg',
  Brilliance: '/images/gallery/white-floral-arch-red-carpet-aisle.jpg',
}

async function main() {
  console.log('Applying package cover photos...')

  for (const [name, photoUrl] of Object.entries(PACKAGE_PHOTOS)) {
    // EventPackage.name is not unique in the schema, so match by name with
    // updateMany rather than a unique update. Works for both the fixed demo
    // IDs from the seed and older rows with generated IDs.
    const result = await prisma.eventPackage.updateMany({
      where: { name },
      data: { photoUrl },
    })
    console.log(`  ${result.count > 0 ? '✅' : '⚠️ '} ${name}: ${result.count} row(s) → ${photoUrl}`)
  }

  console.log('Done.')
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())