import { NextResponse } from 'next/server'
import { getSettings } from '@/lib/settings'
import { serverError } from '@/lib/api'

export async function GET() {
  try {
    const settings = await getSettings()
    return NextResponse.json({
      settings: [
        { key: 'SHOW_PACKAGE_PRICES', value: String(settings.showPackagePrices) },
        { key: 'SHOW_PACKAGE_FLYERS', value: String(settings.showPackageFlyers) },
        { key: 'DOWN_PAYMENT_PERCENTAGE', value: String(settings.downPaymentPercentage) },
        { key: 'CANCELLATION_FEE', value: String(settings.cancellationFee) },
        { key: 'AGREEMENT_VERSION', value: settings.agreementVersion },
        { key: 'MAX_EVENTS_PER_DAY', value: '1' },
      ],
      values: settings,
    })
  } catch (error) {
    return serverError(error, 'Failed to fetch public settings')
  }
}
