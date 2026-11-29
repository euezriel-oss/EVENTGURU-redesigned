import { cookies } from 'next/headers'
import crypto from 'crypto'
import { prisma } from './prisma'

function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET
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

export class AuthError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export function signToken(payload: SessionUser): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('base64url')
  return `${data}.${signature}`
}

export function verifyToken(token: string): SessionUser | null {
  try {
    const [data, signature] = token.split('.')
    if (!data || !signature) return null

    const expectedSignature = crypto.createHmac('sha256', SECRET_KEY).update(data).digest('base64url')
    const a = Buffer.from(signature, 'base64url')
    const b = Buffer.from(expectedSignature, 'base64url')
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null

    return JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as SessionUser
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
    },
  })

  if (!dbUser || !dbUser.isActive) return null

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

export async function setSessionCookie(user: SessionUser) {
  const token = signToken(user)
  const cookieStore = await cookies()
  cookieStore.set('eventguru_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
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
