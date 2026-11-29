'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { MapPin, Phone, Mail, Clock, Facebook, Heart } from 'lucide-react'

export function Footer() {
  const [showPrices, setShowPrices] = useState(false)

  useEffect(() => {
    fetch('/api/settings/public')
      .then((res) => res.json())
      .then((data) => {
        const setting = data.settings?.find((s: { key: string; value: string }) => s.key === 'SHOW_PACKAGE_PRICES')
        setShowPrices(setting?.value === 'true')
      })
      .catch((err) => console.error('Failed to fetch settings:', err))
  }, [])

  const packageLinks = [
    { name: 'Blooms', type: 'Civil Wedding', price: '₱105,000', href: '/packages#blooms' },
    { name: 'Sparkle', type: 'Church Wedding', price: '₱160,000', href: '/packages#sparkle' },
    { name: 'Radiance', type: 'Church Wedding', price: '₱195,000', href: '/packages#radiance' },
    { name: 'Brilliance', type: 'Church Wedding', price: '₱305,000', href: '/packages#brilliance' },
  ]

  return (
    <footer className="bg-white border-t border-[#2F7F8A]/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand & Story */}
          <div className="space-y-4">
            <div className="relative h-14 w-44">
              <Image
                src="/logo.png"
                alt="eventguru - E.L.A. Wedding & Event Decors"
                fill
                className="object-contain object-left"
              />
            </div>
            <p className="text-sm text-[#6B7778] leading-relaxed">
              Founded and personally styled by Edson Lumajen Azuelo (Mr. E). We coordinate weddings, catering, and milestone celebrations to make every moment seamless and worthy.
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#5FB8C4]/10 text-[#2F7F8A]">
                Bacolod City, Philippines
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#2E3A3B] mb-4">
              Packages & Styling
            </h3>
            <ul className="space-y-2.5 text-sm">
              {packageLinks.map((pkg) => (
                <li key={pkg.name}>
                  <Link href={pkg.href} className="text-[#6B7778] hover:text-[#2F7F8A] transition-colors">
                    {pkg.name} ({pkg.type}{showPrices ? ` - ${pkg.price}` : ''})
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/gallery" className="text-[#6B7778] hover:text-[#2F7F8A] transition-colors">
                  Styling Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#2E3A3B] mb-4">
              Visit or Inquire
            </h3>
            <ul className="space-y-3 text-sm text-[#6B7778]">
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-[#2F7F8A] shrink-0 mt-0.5" />
                <span>715 B.S. Aquino Dr., Brgy. Villamonte, Bacolod City, Negros Occidental</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-[#2F7F8A] shrink-0" />
                <a href="tel:09771862707" className="hover:text-[#2F7F8A] transition-colors">
                  0977 186 2707
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-[#2F7F8A] shrink-0" />
                <a href="mailto:e.eventguru@gmail.com" className="hover:text-[#2F7F8A] transition-colors">
                  e.eventguru@gmail.com
                </a>
              </li>
              <li className="flex items-center space-x-3">
                <Facebook className="w-4 h-4 text-[#2F7F8A] shrink-0" />
                <span className="text-xs">Mr. E - The EventGuru Coordinator & Stylist</span>
              </li>
            </ul>
          </div>

          {/* Mr. E Personal Promise */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#2E3A3B] mb-4">
              The Personal Touch
            </h3>
            <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#2F7F8A]/10 space-y-2">
              <p className="text-xs text-[#2E3A3B] italic leading-relaxed">
                "My passion is designing and decorating. I work closely with each celebrant so you can rest easy, knowing everything is handled with care."
              </p>
              <p className="text-xs font-semibold text-[#2F7F8A] text-right">
                — Edson Lumajen Azuelo (Mr. E)
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-[#6B7778]">
              <span>Office visits by appointment</span>
              <span className="text-[#5F8A66] font-medium">Bacolod City</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-[#2F7F8A]/10 flex flex-col sm:flex-row items-center justify-between text-xs text-[#6B7778] space-y-4 sm:space-y-0">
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
