import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { setSessionCookie } from '@/lib/session'
import { checkRateLimit, clientIp, resetRateLimit } from '@/lib/rateLimit'

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(200),
})

// A valid bcrypt hash compared when the account does not exist, so response
// timing does not reveal which emails are registered.
const DUMMY_HASH = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'

const INVALID_MESSAGE = 'Invalid email or password'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: INVALID_MESSAGE }, { status: 401 })
    }
    const email = parsed.data.email.toLowerCase()
    const { password } = parsed.data

    const ipKey = `login:ip:${clientIp(request)}`
    const emailKey = `login:email:${email}`
    const ipLimit = checkRateLimit(ipKey)
    const emailLimit = checkRateLimit(emailKey)
    if (!ipLimit.allowed || !emailLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many attempts. Please wait 15 minutes and try again.' },
        { status: 429, headers: { 'Retry-After': String(Math.max(ipLimit.retryAfterSeconds, emailLimit.retryAfterSeconds)) } },
      )
    }

    const user = await prisma.user.findUnique({ where: { email } })

    // Always run a bcrypt compare, and never reveal account state: unknown
    // email, wrong password, and deactivated accounts get the same response.
    const isValidPassword = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)
    if (!user || !isValidPassword || !user.isActive) {
      return NextResponse.json({ error: INVALID_MESSAGE }, { status: 401 })
    }

    resetRateLimit(ipKey, emailKey)

    await setSessionCookie({
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      mustChangePassword: user.mustChangePassword,
      isActive: user.isActive,
      tokenVersion: user.tokenVersion,
    })

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        mustChangePassword: user.mustChangePassword,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
