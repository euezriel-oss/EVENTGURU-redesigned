import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireMasterAdmin } from '@/lib/session'
import { jsonError, serverError } from '@/lib/api'
import { getSettings, setSetting } from '@/lib/settings'

export async function GET() {
  try {
    await requireMasterAdmin()
    const values = await getSettings()
    const settings = [
      { key: 'MAX_EVENTS_PER_DAY', value: '1', displayName: 'Events per day', description: 'Locked at one approved event per day', type: 'number', locked: true },
      { key: 'DOWN_PAYMENT_PERCENTAGE', value: String(values.downPaymentPercentage), displayName: 'Default down payment %', description: 'Used unless a custom amount is set for a booking', type: 'number' },
      { key: 'CANCELLATION_FEE', value: String(values.cancellationFee), displayName: 'Cancellation compensation (PHP)', description: 'Shown in the agreement and charged only after an approved booking is cancelled', type: 'number' },
      { key: 'SHOW_PACKAGE_PRICES', value: String(values.showPackagePrices), displayName: 'Show package prices', description: 'Off hides package and add-on prices from public pages', type: 'boolean' },
      { key: 'SHOW_PACKAGE_FLYERS', value: String(values.showPackageFlyers), displayName: 'Show package flyers (they contain prices)', description: 'Off hides package flyers from public pages; owner (MASTER_ADMIN) can always view them', type: 'boolean' },
    ]
    return NextResponse.json({
      settings,
      agreementVersion: values.agreementVersion,
      smtp: {
        configured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
        host: process.env.SMTP_HOST || '',
        port: process.env.SMTP_PORT || '587',
        from: process.env.SMTP_FROM || '',
      },
    })
  } catch (error) {
    return serverError(error, 'Failed to fetch settings')
  }
}

export async function PATCH(request: Request) {
  try {
    await requireMasterAdmin()
    const body = await request.json()
    for (const [key, value] of Object.entries(body)) {
      if (key === 'MAX_EVENTS_PER_DAY' && String(value) !== '1') return jsonError('Events per day is locked at 1', 400)
      if (key === 'DOWN_PAYMENT_PERCENTAGE') {
        const amount = Number(value)
        if (!Number.isFinite(amount) || amount < 1 || amount > 100) return jsonError('Down payment must be between 1 and 100', 400)
        await setSetting(key, amount)
      } else if (key === 'CANCELLATION_FEE') {
        const amount = Number(value)
        if (!Number.isFinite(amount) || amount < 0) return jsonError('Cancellation compensation cannot be negative', 400)
        await setSetting(key, amount)
      } else if (key === 'SHOW_PACKAGE_PRICES') {
        await setSetting(key, Boolean(value))
      } else if (key === 'SHOW_PACKAGE_FLYERS') {
        await setSetting(key, Boolean(value))
      } else if (key === 'AGREEMENT_VERSION') {
        await setSetting(key, String(value).trim())
      } else if (key === 'MAX_EVENTS_PER_DAY') {
        await setSetting(key, 1)
      }
    }
    await prisma.setting.upsert({ where: { key: 'MAX_EVENTS_PER_DAY' }, update: { value: '1' }, create: { key: 'MAX_EVENTS_PER_DAY', value: '1' } })
    return NextResponse.json({ settings: await getSettings() })
  } catch (error) {
    return serverError(error, 'Failed to update settings')
  }
}
