import { prisma } from './prisma'

interface SendEmailInput {
  to: string
  subject: string
  body: string
}

export async function sendEmail({ to, subject, body }: SendEmailInput): Promise<boolean> {
  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS
  const from = process.env.SMTP_FROM || 'eventguru <no-reply@eventguru.local>'

  if (!host || !user || !pass) {
    // Demonstration-safe fallback: preserve the email and print it to the server console.
    await prisma.emailOutbox.create({
      data: { to, subject, body, status: 'PENDING' },
    })
    console.log('--- EMAIL OUTBOX (SMTP not configured) ---')
    console.log(`To: ${to}`)
    console.log(`Subject: ${subject}`)
    console.log(body)
    console.log('------------------------------------------')
    return false
  }

  try {
    const nodemailer = await import('nodemailer')
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user, pass },
    })

    await transporter.sendMail({ from, to, subject, text: body })

    await prisma.emailOutbox.create({
      data: { to, subject, body, status: 'SENT', sentAt: new Date() },
    })
    return true
  } catch (error) {
    console.error('SMTP send failed:', error)
    await prisma.emailOutbox.create({
      data: {
        to,
        subject,
        body,
        status: 'FAILED',
        error: error instanceof Error ? error.message : 'Unknown SMTP error',
      },
    })
    return false
  }
}
