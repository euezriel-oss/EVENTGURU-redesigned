import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { getSettings } from '@/lib/settings'
import { PackageGrid } from './PackageGrid'

export const metadata = {
  title: 'Signature Event Packages',
  description: 'Explore customizable wedding and event coordination and styling packages by Mr. E in Bacolod City.',
  openGraph: {
    title: 'Signature Event Packages',
    description: 'Choose a starting point, then shape the styling and details around your celebration with Mr. E.',
    images: ['/images/gallery/long-banquet-table-tall-florals-candelabra.jpg'],
  },
}

export default async function PackagesPage() {
  const [packages, settings, user] = await Promise.all([
    prisma.eventPackage.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }),
    getSettings(),
    getSession(),
  ])
  const showPrices = settings.showPackagePrices || user?.role === 'MASTER_ADMIN'
  const publicPackages = packages.map((pkg) => ({ ...pkg, basePrice: showPrices ? pkg.basePrice : null }))

  return (
    <main className="flex-1">
      <section className="border-b border-teal/10 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-4 text-center">
          <span className="inline-flex items-center rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal">All-inclusive packages</span>
          <h1 className="font-serif text-4xl font-bold text-charcoal sm:text-5xl lg:text-6xl">Signature Event Packages</h1>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-text-secondary">
            Each package provides a starting guest count and can be customized with additional guests and bespoke styling add-ons.
          </p>
        </div>
      </section>

      <section className="flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <PackageGrid packages={publicPackages} showPrices={Boolean(showPrices)} showFlyers={settings.showPackageFlyers} />
        </div>
      </section>
    </main>
  )
}
