import { NextRequest, NextResponse } from 'next/server'
import { createReadStream } from 'fs'
import { stat } from 'fs/promises'
import { Readable } from 'stream'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { isPrivateUploadKind, privateUploadPath, privateUploadUrl } from '@/lib/uploads'

export const runtime = 'nodejs'

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
}

function referencedPhoto(photos: string, url: string, legacyUrl: string) {
  try {
    const parsed: unknown = JSON.parse(photos)
    return Array.isArray(parsed) && parsed.some((item) => item === url || item === legacyUrl)
  } catch {
    return false
  }
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const user = await getSession()
    if (!user) return jsonError('Unauthorized', 401)
    if (user.role === 'SUB_ADMIN') return jsonError('Sub admins cannot access private files', 403)

    const segments = (await params).path
    if (segments.length !== 2 || !isPrivateUploadKind(segments[0])) return jsonError('File not found', 404)
    const [kind, filename] = segments
    const url = privateUploadUrl(kind, filename)
    const legacyUrl = `/uploads/${filename}`
    let ownerId: string | null = null

    if (kind === 'payment') {
      const payment = await prisma.payment.findFirst({
        where: { proofImageUrl: { in: [url, legacyUrl] } },
        select: { booking: { select: { clientId: true } } },
      })
      ownerId = payment?.booking.clientId || null
    } else if (kind === 'chat') {
      const message = await prisma.chatMessage.findFirst({
        where: { imageUrl: { in: [url, legacyUrl] } },
        select: { thread: { select: { clientId: true } } },
      })
      ownerId = message?.thread.clientId || null
    } else {
      const bookings = await prisma.booking.findMany({
        where: { referencePhotos: { contains: filename } },
        select: { clientId: true, referencePhotos: true },
      })
      ownerId = bookings.find((booking) => referencedPhoto(booking.referencePhotos, url, legacyUrl))?.clientId || null
    }

    if (!ownerId) return jsonError('File not found', 404)
    if (user.role === 'CLIENT' && user.id !== ownerId) return jsonError('Access denied', 403)

    let filePath: string
    try {
      filePath = privateUploadPath(kind, filename)
    } catch {
      return jsonError('File not found', 404)
    }
    const fileStat = await stat(filePath).catch(() => null)
    if (!fileStat?.isFile()) return jsonError('File not found', 404)

    const extension = filename.split('.').pop()?.toLowerCase() || ''
    const contentType = CONTENT_TYPES[extension]
    if (!contentType) return jsonError('File not found', 404)
    const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>
    return new NextResponse(stream, {
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(fileStat.size),
        'Content-Disposition': `inline; filename="${filename}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    return serverError(error, 'Failed to load private file')
  }
}
