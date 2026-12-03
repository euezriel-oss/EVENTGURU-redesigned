import { NextRequest, NextResponse } from 'next/server'
import { createReadStream } from 'fs'
import { stat } from 'fs/promises'
import { Readable } from 'stream'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { getSettings } from '@/lib/settings'
import { jsonError, serverError } from '@/lib/api'

export const runtime = 'nodejs'

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
}

const VALID_FLYERS = ['blooms', 'sparkle', 'radiance', 'brilliance']

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params
    const flyerName = name.toLowerCase()

    if (!VALID_FLYERS.includes(flyerName)) {
      return jsonError('Flyer not found', 404)
    }

    // Check settings for access control
    const settings = await getSettings()
    const showFlyers = settings.showPackageFlyers

    const user = await getSession()
    const isMasterAdmin = user?.role === 'MASTER_ADMIN'

    // If flyers are disabled and user is not MASTER_ADMIN, return 404
    if (!showFlyers && !isMasterAdmin) {
      return jsonError('Flyer not found', 404)
    }

    // MASTER_ADMIN always gets access
    if (isMasterAdmin) {
      // fall through to serve file
    } else if (!user) {
      // Anonymous users get access only if showFlyers is true
      // (already checked above)
    } else if (user.role === 'CLIENT' || user.role === 'SUB_ADMIN') {
      // CLIENT and SUB_ADMIN get access only if showFlyers is true
      // (already checked above)
    }

    const filePath = path.join(process.cwd(), 'private-assets', 'flyers', `${flyerName}.jpg`)
    const fileStat = await stat(filePath).catch(() => null)
    if (!fileStat?.isFile()) return jsonError('Flyer not found', 404)

    const contentType = CONTENT_TYPES['jpg']
    const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>
    return new NextResponse(stream, {
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(fileStat.size),
        'Content-Disposition': `inline; filename="${flyerName}.jpg"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    return serverError(error, 'Failed to load flyer')
  }
}