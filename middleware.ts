import { NextRequest, NextResponse } from 'next/server'

const COOKIE_NAME = 'eventguru_session'

type SessionPayload = {
  id: string
  role?: 'MASTER_ADMIN' | 'SUB_ADMIN' | 'CLIENT'
  mustChangePassword?: boolean
}

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

async function verifyToken(token: string): Promise<SessionPayload | null> {
  const secret = process.env.NEXTAUTH_SECRET
  if (!secret) return null

  const [data, signature] = token.split('.')
  if (!data || !signature) return null

  try {
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    )
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(signature) as unknown as ArrayBuffer,
      encoder.encode(data)
    )
    if (!valid) return null
    return JSON.parse(new TextDecoder().decode(base64UrlToBytes(data))) as SessionPayload
  } catch {
    return null
  }
}

function dashboardFor(role?: string): string {
  if (role === 'MASTER_ADMIN') return '/owner/dashboard'
  if (role === 'SUB_ADMIN') return '/sub-admin/dashboard'
  if (role === 'CLIENT') return '/client/dashboard'
  return '/login'
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(COOKIE_NAME)?.value
  const session = token ? await verifyToken(token) : null

  const isClientArea = pathname.startsWith('/client')
  const isMasterArea = pathname.startsWith('/owner')
  const isSubAdminArea = pathname.startsWith('/sub-admin')
  const isPasswordChange = pathname === '/change-password'

  // This is a fast UX gate; every page/API still rechecks the live database session.
  if ((isClientArea || isMasterArea || isSubAdminArea || isPasswordChange) && !session) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (session?.mustChangePassword && !isPasswordChange) {
    return NextResponse.redirect(new URL('/change-password', request.url))
  }

  const wrongArea =
    (isClientArea && session?.role !== 'CLIENT') ||
    (isMasterArea && session?.role !== 'MASTER_ADMIN') ||
    (isSubAdminArea && session?.role !== 'SUB_ADMIN')

  if (wrongArea) {
    return NextResponse.redirect(new URL(dashboardFor(session?.role), request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/client/:path*', '/owner/:path*', '/sub-admin/:path*', '/change-password'],
}
