'use client'

import Link from 'next/link'
import { MapPin, Phone, Mail, Facebook } from 'lucide-react'
import { Wordmark } from './Wordmark'

export function Footer() {
  const packageLinks = [
    { name: 'Blooms', type: 'Civil Wedding', href: '/packages#blooms' },
    { name: 'Sparkle', type: 'Church Wedding', href: '/packages#sparkle' },
    { name: 'Radiance', type: 'Church Wedding', href: '/packages#radiance' },
    { name: 'Brilliance', type: 'Church Wedding', href: '/packages#brilliance' },
  ]

  return (
    <footer className="bg-white mt-auto">
      <div className="eg-tricolor-rule" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand & Story */}
          <div className="space-y-4">
            <div className="py-2">
              <Wordmark />
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Founded and personally styled by Edson Lumajen Azuelo (Mr. E). We coordinate weddings, catering, and milestone celebrations to make every moment seamless and worthy.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-teal/10 text-teal">
                Bacolod City, Philippines
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink mb-4">
              Packages & Styling
            </h3>
            <ul className="space-y-2.5 text-sm">
              {packageLinks.map((pkg) => (
                <li key={pkg.name}>
                  <Link href={pkg.href} className="text-ink-secondary hover:text-teal transition-colors">
                    {pkg.name} ({pkg.type})
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/gallery" className="text-ink-secondary hover:text-teal transition-colors">
                  Styling Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink mb-4">
              Visit or Inquire
            </h3>
            <ul className="space-y-3 text-sm text-ink-secondary">
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-teal shrink-0 mt-0.5" />
                <span>715 B.S. Aquino Dr., Brgy. Villamonte, Bacolod City, Negros Occidental</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-teal shrink-0" />
                <a href="tel:09771862707" className="hover:text-teal transition-colors">
                  0977 186 2707
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-teal shrink-0" />
                <a href="mailto:e.eventguru@gmail.com" className="hover:text-teal transition-colors">
                  e.eventguru@gmail.com
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Facebook className="w-4 h-4 text-teal shrink-0" />
                <span className="text-xs">Mr. E - The EventGuru Coordinator & Stylist</span>
              </li>
            </ul>
          </div>

          {/* Mr. E Personal Promise */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink mb-4">
              The Personal Touch
            </h3>
            <div className="p-4 rounded-xl bg-paper border border-teal/10 space-y-2">
              <p className="text-xs text-ink italic leading-relaxed">
                &quot;My passion is designing and decorating. I work closely with each celebrant so you can rest easy, knowing everything is handled with care.&quot;
              </p>
              <p className="text-xs font-semibold text-teal text-right">
                — Edson Lumajen Azuelo (Mr. E)
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-ink-secondary">
              <span>Office visits by appointment</span>
              <span className="text-sage font-medium">Bacolod City</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-teal/10 flex flex-col sm:flex-row items-center justify-between text-xs text-ink-secondary space-y-4 sm:space-y-0">
          <p>
            © {new Date().getFullYear()} eventguru - E.L.A. Wedding & Event Decors. All rights reserved.
          </p>
          <p className="flex items-center space-x-1">
            <span>Designed for weddings & milestone moments</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
