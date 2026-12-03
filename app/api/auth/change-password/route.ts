import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getSession, setSessionCookie } from '@/lib/session'
import { checkRateLimit, clientIp, resetRateLimit } from '@/lib/rateLimit'

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(200),
  newPassword: z.string()
    .min(8, 'New password must be at least 8 characters')
    .max(200)
    .regex(/[A-Za-z]/, 'New password must include a letter')
    .regex(/\d/, 'New password must include a number'),
})

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const ipKey = `change-password:ip:${clientIp(request)}`
    const userKey = `change-password:user:${session.id}`
    const ipLimit = checkRateLimit(ipKey)
    const userLimit = checkRateLimit(userKey)
    if (!ipLimit.allowed || !userLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many attempts. Please wait 15 minutes and try again.' },
        { status: 429, headers: { 'Retry-After': String(Math.max(ipLimit.retryAfterSeconds, userLimit.retryAfterSeconds)) } },
      )
    }

    const body = await request.json().catch(() => null)
    const parsed = passwordSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Please check your passwords' }, { status: 400 })
    }
    const { currentPassword, newPassword } = parsed.data
    if (currentPassword === newPassword) {
      return NextResponse.json({ error: 'New password must be different from your current password' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { id: session.id } })
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!isValid) return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })

    const passwordHash = await bcrypt.hash(newPassword, 10)
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, mustChangePassword: false, tokenVersion: { increment: 1 } },
    })

    resetRateLimit(ipKey, userKey)
    // Reissue this session at the new version; every previously issued token is now invalid.
    await setSessionCookie({ ...session, mustChangePassword: false, tokenVersion: updated.tokenVersion })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Change password error:', error)
    return NextResponse.json({ error: 'Failed to update password' }, { status: 500 })
  }
}
