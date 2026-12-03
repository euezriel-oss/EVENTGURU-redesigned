#!/usr/bin/env node
/**
 * prepare-images.ts
 *
 * Reads ./pictures and writes optimized copies:
 * - 19 event photos → public/images/gallery/ (max 1600px long side, JPEG 82, EXIF stripped)
 *   (one source photo, prefix 723119630, is skipped as too dark)
 * - 4 flyers → private-assets/flyers/ (max 2000px wide, JPEG 90, EXIF stripped)
 *
 * Requires sharp (already available via Next.js).
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PICTURES_DIR = path.join(ROOT, 'pictures')
const GALLERY_OUT_DIR = path.join(ROOT, 'public', 'images', 'gallery')
const FLYERS_OUT_DIR = path.join(ROOT, 'private-assets', 'flyers')

// Map original filename prefix → output filename + category + alt text
const EVENT_PHOTOS = [
  {
    prefix: '541623840',
    outName: 'shoes-rings-invitation-white-roses.jpg',
    category: 'Details',
    alt: 'White wedding shoes, rings, and invitation card resting on white roses',
  },
  {
    prefix: '678541606',
    outName: 'stage-100-number-portrait-backdrop.jpg',
    category: 'Celebrations & Events',
    alt: 'Stage with a large "100" number and portrait backdrop under red and blue lighting',
  },
  {
    prefix: '679467929',
    outName: 'buffet-chafing-dishes-catering-staff.jpg',
    category: 'Catering',
    alt: 'Buffet chafing dishes with catering staff serving',
  },
  {
    prefix: '722163551',
    outName: 'long-banquet-table-tall-florals-candelabra.jpg',
    category: 'Reception & Tables',
    alt: 'Long banquet table with tall floral centerpieces and crystal candelabra in bright light',
  },
  {
    prefix: '722182740',
    outName: 'long-banquet-table-tall-florals-portrait.jpg',
    category: 'Reception & Tables',
    alt: 'Long banquet table with tall floral centerpieces, portrait orientation',
  },
  {
    prefix: '724109826',
    outName: 'dark-venue-draped-white-fabric-ceiling.jpg',
    category: 'Styling',
    alt: 'Dark event venue with draped white fabric ceiling',
  },
  {
    prefix: '724129625',
    outName: 'couple-under-draped-fabric-ceiling.jpg',
    category: 'Weddings',
    alt: 'Couple standing under draped white fabric ceiling',
  },
  {
    prefix: '724153029',
    outName: 'couple-on-floral-stage-light-beams.jpg',
    category: 'Weddings',
    alt: 'Couple on a floral stage with dramatic light beams',
  },
  {
    prefix: '724175175',
    outName: 'couple-kissing-backlit-silhouette.jpg',
    category: 'Special Moments',
    alt: 'Couple kissing in a backlit silhouette',
  },
  {
    prefix: '724293431',
    outName: 'couple-embracing-outdoors-daylight-flowers.jpg',
    category: 'Special Moments',
    alt: 'Couple embracing outdoors in daylight surrounded by flowers',
  },
  {
    prefix: '724459979',
    outName: 'draped-ceiling-couple-center.jpg',
    category: 'Weddings',
    alt: 'Draped ceiling with couple in the center',
  },
  {
    prefix: '724811942',
    outName: 'long-table-flower-centerpieces-dim.jpg',
    category: 'Reception & Tables',
    alt: 'Long table with flower centerpieces in dim lighting',
  },
  {
    prefix: '731158496',
    outName: 'display-booth-floral-arch-mall.jpg',
    category: 'Celebrations & Events',
    alt: 'Display booth with floral arch and table inside a mall',
  },
  {
    prefix: '767101611',
    outName: 'shoes-invitation-set-wood.jpg',
    category: 'Details',
    alt: 'Wedding shoes and invitation set on a wooden surface',
  },
  {
    prefix: '767300912',
    outName: 'her-vow-card-with-rings.jpg',
    category: 'Details',
    alt: '"Her Vow" card with wedding rings',
  },
  {
    prefix: '814695819',
    outName: 'red-black-styled-table-perfume-candles.jpg',
    category: 'Details',
    alt: 'Red and black styled table with perfume bottles and candles',
  },
  {
    prefix: '815469355',
    outName: 'white-backdrop-script-names-flowers.jpg',
    category: 'Backdrops & Arches',
    alt: 'White backdrop with script names and flowers',
  },
  {
    prefix: '816394345',
    outName: 'white-floral-arch-red-carpet-aisle.jpg',
    category: 'Ceremony',
    alt: 'White floral arch with red carpet aisle',
  },
  {
    prefix: '877055499',
    outName: 'ballroom-purple-blue-lighting-led-screen.jpg',
    category: 'Celebrations & Events',
    alt: 'Ballroom with purple and blue lighting, LED screen, and round tables',
  },
]

const FLYERS = [
  {
    prefix: '701343511', // Blooms
    outName: 'blooms.jpg',
    packageName: 'Blooms',
  },
  {
    prefix: '701221542', // Sparkle
    outName: 'sparkle.jpg',
    packageName: 'Sparkle',
  },
  {
    prefix: '700890640', // Radiance
    outName: 'radiance.jpg',
    packageName: 'Radiance',
  },
  {
    prefix: '701184141', // Brilliance
    outName: 'brilliance.jpg',
    packageName: 'Brilliance',
  },
]

const SKIPPED = ['723119630'] // Too dark

async function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

function findInputFile(prefix: string): string | null {
  const files = fs.readdirSync(PICTURES_DIR)
  const match = files.find((f) => f.startsWith(prefix))
  return match ? path.join(PICTURES_DIR, match) : null
}

async function processEventPhotos() {
  console.log('\n=== Processing 19 event photos ===')
  await ensureDir(GALLERY_OUT_DIR)

  const results: { name: string; before: number; after: number }[] = []

  for (const photo of EVENT_PHOTOS) {
    const inputPath = findInputFile(photo.prefix)
    if (!inputPath) {
      console.warn(`  ⚠️  Missing input for ${photo.prefix}`)
      continue
    }

    const before = fs.statSync(inputPath).size
    const outputPath = path.join(GALLERY_OUT_DIR, photo.outName)

    await sharp(inputPath)
      .rotate() // auto-orient from EXIF
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      // sharp drops EXIF/metadata by default; only withMetadata() keeps it.
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(outputPath)

    const after = fs.statSync(outputPath).size
    results.push({ name: photo.outName, before, after })
    console.log(`  ✅ ${photo.outName}  ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB  (${((1 - after / before) * 100).toFixed(1)}% reduction)`)
  }

  return results
}

async function processFlyers() {
  console.log('\n=== Processing 4 package flyers ===')
  await ensureDir(FLYERS_OUT_DIR)

  const results: { name: string; before: number; after: number }[] = []

  for (const flyer of FLYERS) {
    const inputPath = findInputFile(flyer.prefix)
    if (!inputPath) {
      console.warn(`  ⚠️  Missing input for ${flyer.prefix} (${flyer.packageName})`)
      continue
    }

    const before = fs.statSync(inputPath).size
    const outputPath = path.join(FLYERS_OUT_DIR, flyer.outName)

    await sharp(inputPath)
      .rotate()
      .resize({ width: 2000, withoutEnlargement: true })
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(outputPath)

    const after = fs.statSync(outputPath).size
    results.push({ name: flyer.outName, before, after })
    console.log(`  ✅ ${flyer.outName}  ${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB  (${((1 - after / before) * 100).toFixed(1)}% reduction)`)
  }

  return results
}

async function main() {
  console.log('Preparing optimized images from ./pictures...')

  const [eventResults, flyerResults] = await Promise.all([
    processEventPhotos(),
    processFlyers(),
  ])

  console.log('\n=== Size summary ===')
  console.log('\nEvent photos (public/images/gallery/):')
  let eventBefore = 0,
    eventAfter = 0
  for (const r of eventResults) {
    eventBefore += r.before
    eventAfter += r.after
    console.log(`  ${r.name}: ${(r.before / 1024).toFixed(0)} KB → ${(r.after / 1024).toFixed(0)} KB`)
  }
  console.log(`  Total: ${(eventBefore / 1024).toFixed(0)} KB → ${(eventAfter / 1024).toFixed(0)} KB  (${((1 - eventAfter / eventBefore) * 100).toFixed(1)}% reduction)`)

  console.log('\nFlyers (private-assets/flyers/):')
  let flyerBefore = 0,
    flyerAfter = 0
  for (const r of flyerResults) {
    flyerBefore += r.before
    flyerAfter += r.after
    console.log(`  ${r.name}: ${(r.before / 1024).toFixed(0)} KB → ${(r.after / 1024).toFixed(0)} KB`)
  }
  console.log(`  Total: ${(flyerBefore / 1024).toFixed(0)} KB → ${(flyerAfter / 1024).toFixed(0)} KB  (${((1 - flyerAfter / flyerBefore) * 100).toFixed(1)}% reduction)`)

  console.log('\n=== Done ===')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})