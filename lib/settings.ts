import { prisma } from './prisma'

export interface PublicAppSettings {
  maxEventsPerDay: number
  downPaymentPercentage: number
  cancellationFee: number
  showPackagePrices: boolean
  showPackageFlyers: boolean
  agreementVersion: string
}

const DEFAULTS: PublicAppSettings = {
  maxEventsPerDay: 1,
  downPaymentPercentage: 30,
  cancellationFee: 2000,
  showPackagePrices: false,
  showPackageFlyers: false,
  agreementVersion: '2026-11-v1',
}

export async function getSettings(): Promise<PublicAppSettings> {
  const rows = await prisma.setting.findMany()
  const map = new Map(rows.map((row) => [row.key, row.value]))
  const num = (key: string, fallback: number) => {
    const stored = map.get(key)
    const value = Number(stored)
    return stored !== undefined && Number.isFinite(value) && value >= 0 ? value : fallback
  }
  return {
    maxEventsPerDay: 1, // Locked by business rule.
    downPaymentPercentage: num('DOWN_PAYMENT_PERCENTAGE', DEFAULTS.downPaymentPercentage),
    cancellationFee: num('CANCELLATION_FEE', DEFAULTS.cancellationFee),
    showPackagePrices: (map.get('SHOW_PACKAGE_PRICES') ?? 'false') === 'true',
    showPackageFlyers: (map.get('SHOW_PACKAGE_FLYERS') ?? 'false') === 'true',
    agreementVersion: map.get('AGREEMENT_VERSION') || DEFAULTS.agreementVersion,
  }
}

export async function setSetting(key: string, value: string | number | boolean) {
  await prisma.setting.upsert({
    where: { key },
    update: { value: String(value) },
    create: { key, value: String(value) },
  })
}
