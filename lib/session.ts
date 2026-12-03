import { cookies } from 'next/headers'
import crypto from 'crypto'
import { prisma } from './prisma'

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.length < 32 || secret.includes('your-secret-here')) {
      throw new Error('NEXTAUTH_SECRET must be set to a random value of at least 32 characters in production.')
    }
    return secret
  }
  if (!secret) {
    throw new Error('NEXTAUTH_SECRET is missing. Add it to .env before starting the app.')
  }
  return secret
}

const SECRET_KEY = getSecret()

export type UserRole = 'MASTER_ADMIN' | 'SUB_ADMIN' | 'CLIENT'

export interface SessionUser {
  id: string
  email: string
  role: UserRole
  firstName: string
  lastName: string
  mustChangePassword?: boolean
  isActive: boolean
}

export interface TokenPayload extends SessionUser {
  /** Unix seconds after which the token is invalid, independent of the cookie lifetime. */
  exp: number
  /** Must match User.tokenVersion; incremented on password change to invalidate old tokens. */
  tokenVersion: number
}

export class AuthError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export function signToken(payload: SessionUser & { exp?: number; tokenVersion?: number }): string {
  const { exp, tokenVersion, ...user } = payload
  const data = Buffer.from(JSON.stringify({
    ...user,
    exp: exp ?? Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
    tokenVersion: tokenVersion ?? 0,
  } satisfies TokenPayload)).toString('base64url')
  const signature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('base64url')
  return `${data}.${signature}`
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const [data, signature] = token.split('.')
    if (!data || !signature) return null

    const expectedSignature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('base64url')
    const a = Buffer.from(signature, 'base64url')
    const b = Buffer.from(expectedSignature, 'base64url')
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null

    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as TokenPayload
    if (typeof payload.exp !== 'number' || payload.exp * 1000 <= Date.now()) return null
    if (typeof payload.tokenVersion !== 'number') return null
    return payload
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('eventguru_session')?.value
  if (!token) return null

  const claimed = verifyToken(token)
  if (!claimed) return null

  // Never trust the cookie claim: load the current database user for every request.
  const dbUser = await prisma.user.findUnique({
    where: { id: claimed.id },
    select: {
      id: true,
      email: true,
      role: true,
      firstName: true,
      lastName: true,
      mustChangePassword: true,
      isActive: true,
      tokenVersion: true,
    },
  })

  // Password changes bump tokenVersion, which invalidates every older token.
  if (!dbUser || !dbUser.isActive || dbUser.tokenVersion !== claimed.tokenVersion) return null

  return {
    id: dbUser.id,
    email: dbUser.email,
    role: dbUser.role as UserRole,
    firstName: dbUser.firstName,
    lastName: dbUser.lastName,
    mustChangePassword: dbUser.mustChangePassword,
    isActive: dbUser.isActive,
  }
}

export async function setSessionCookie(user: SessionUser & { tokenVersion?: number }) {
  const token = signToken(user)
  const cookieStore = await cookies()
  cookieStore.set('eventguru_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: '/',
  })
}

export async function clearSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete('eventguru_session')
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getSession()
  if (!user) throw new AuthError('Authentication required', 401)
  return user
}

export async function requireMasterAdmin(): Promise<SessionUser> {
  const user = await requireAuth()
  if (user.role !== 'MASTER_ADMIN') throw new AuthError('Master Admin access required', 403)
  return user
}

export async function requireSubAdmin(): Promise<SessionUser> {
  const user = await requireAuth()
  if (user.role !== 'MASTER_ADMIN' && user.role !== 'SUB_ADMIN') throw new AuthError('Admin access required', 403)
  return user
}

// Backward-compatible alias while older routes are migrated.
export const requireOwner = requireMasterAdmin

export function handleError(error: unknown, fallback: string) {
  if (error instanceof AuthError) {
    return {
      status: error.status,
      body: { error: error.message },
    }
  }
  console.error(fallback, error)
  return {
    status: 500,
    body: { error: fallback },
  }
}
