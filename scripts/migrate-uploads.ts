import path from 'path'
import { copyFile, mkdir, readdir, rename, stat, unlink } from 'fs/promises'
import { prisma } from '../lib/prisma'
import {
  PRIVATE_UPLOAD_DIR,
  PrivateUploadKind,
  isPrivateUploadKind,
  privateUploadPath,
  privateUploadUrl,
} from '../lib/uploads'

const PUBLIC_UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')
let movedFiles = 0
let rewrittenUrls = 0

async function moveFile(source: string, destination: string) {
  const sourceStat = await stat(source).catch(() => null)
  const destinationStat = await stat(destination).catch(() => null)
  if (!sourceStat?.isFile()) {
    if (destinationStat?.isFile()) return
    throw new Error(`Upload is missing from both locations: ${path.basename(source)}`)
  }
  if (destinationStat) throw new Error(`Refusing to overwrite an existing private upload: ${path.basename(destination)}`)

  await mkdir(path.dirname(destination), { recursive: true })
  try {
    await rename(source, destination)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error
    await copyFile(source, destination)
    await unlink(source)
  }
  movedFiles += 1
}

async function migrateUrl(url: string, kind: PrivateUploadKind) {
  if (!url.startsWith('/uploads/')) return url
  const filename = url.slice('/uploads/'.length)
  if (!filename || path.basename(filename) !== filename) throw new Error('Unsafe legacy upload path')
  const destination = privateUploadPath(kind, filename)
  await moveFile(path.join(PUBLIC_UPLOAD_DIR, filename), destination)
  rewrittenUrls += 1
  return privateUploadUrl(kind, filename)
}

async function main() {
  const payments = await prisma.payment.findMany({
    where: { proofImageUrl: { not: null } },
    select: { id: true, proofImageUrl: true },
  })
  for (const payment of payments) {
    const nextUrl = await migrateUrl(payment.proofImageUrl!, 'payment')
    if (nextUrl !== payment.proofImageUrl) {
      await prisma.payment.update({ where: { id: payment.id }, data: { proofImageUrl: nextUrl } })
    }
  }

  const messages = await prisma.chatMessage.findMany({
    where: { imageUrl: { not: null } },
    select: { id: true, imageUrl: true },
  })
  for (const message of messages) {
    const nextUrl = await migrateUrl(message.imageUrl!, 'chat')
    if (nextUrl !== message.imageUrl) {
      await prisma.chatMessage.update({ where: { id: message.id }, data: { imageUrl: nextUrl } })
    }
  }

  const bookings = await prisma.booking.findMany({ select: { id: true, referencePhotos: true } })
  for (const booking of bookings) {
    let photos: unknown
    try {
      photos = JSON.parse(booking.referencePhotos)
    } catch {
      continue
    }
    if (!Array.isArray(photos)) continue
    const nextPhotos = await Promise.all(
      photos.map(async (photo) => typeof photo === 'string' ? migrateUrl(photo, 'reference') : photo),
    )
    if (JSON.stringify(nextPhotos) !== JSON.stringify(photos)) {
      await prisma.booking.update({
        where: { id: booking.id },
        data: { referencePhotos: JSON.stringify(nextPhotos) },
      })
    }
  }

  const remaining = await readdir(PUBLIC_UPLOAD_DIR, { withFileTypes: true }).catch(() => [])
  for (const entry of remaining) {
    if (!entry.isFile()) continue
    const prefix = entry.name.split('-', 1)[0]
    const destination = isPrivateUploadKind(prefix)
      ? privateUploadPath(prefix, entry.name)
      : path.join(PRIVATE_UPLOAD_DIR, 'unreferenced', entry.name)
    await moveFile(path.join(PUBLIC_UPLOAD_DIR, entry.name), destination)
  }

  console.log(`Private upload migration complete: ${movedFiles} file(s) moved, ${rewrittenUrls} URL(s) rewritten.`)
}

main()
  .catch((error) => {
    console.error('Private upload migration stopped safely:', error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
