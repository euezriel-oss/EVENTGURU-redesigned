import Link from 'next/link'
import { Sparkles, Heart } from 'lucide-react'
import { GalleryBrowser } from './GalleryBrowser'

export const metadata = {
  title: 'Styling Gallery',
  description: 'Browse real wedding and event styling by Mr. E — floral arches, reception tables, ceremony stages, and milestone celebrations.',
  openGraph: {
    title: 'Styling Gallery',
    description: 'Real weddings and milestone events styled by Mr. E in Bacolod City.',
    images: ['/images/gallery/white-floral-arch-red-carpet-aisle.jpg'],
  },
}

export default function GalleryPage() {
  return (
    <main className="flex-1">
      <section className="border-b border-teal/10 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-6 text-center">
          <span className="inline-flex items-center rounded-full bg-teal/10 px-4 py-1.5 text-sm font-semibold text-teal">
            Styling Gallery
          </span>
          <h1 className="font-serif text-4xl font-bold leading-tight text-charcoal sm:text-5xl lg:text-6xl">
            Our Work <span className="text-teal">Speaks</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-ink-secondary">
            Every celebration tells a story. Browse through our portfolio of weddings, milestone events,
            and custom styling — each crafted with the personal touch that defines EVENTGURU.
          </p>
        </div>
      </section>

      <GalleryBrowser />

      <section className="border-t border-teal/10 bg-background px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl space-y-6 text-center">
          <h2 className="font-serif text-3xl font-bold text-charcoal sm:text-4xl">
            Ready to Create Your Own Story?
          </h2>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-ink-secondary">
            Let&apos;s bring your vision to life. Schedule a consultation with Mr. E to discuss your dream celebration.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/packages"
              className="flex w-full items-center justify-center space-x-2 rounded-xl bg-teal px-8 py-3.5 text-sm font-semibold text-white shadow-soft transition-all hover:bg-teal/90 sm:w-auto"
            >
              <Sparkles className="h-4 w-4" />
              <span>Explore Packages</span>
            </Link>
            <Link
              href="/contact"
              className="flex w-full items-center justify-center space-x-2 rounded-xl border-2 border-teal px-8 py-3.5 text-sm font-semibold text-teal transition-all hover:bg-teal/5 sm:w-auto"
            >
              <Heart className="h-4 w-4" />
              <span>Book a Consultation</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
