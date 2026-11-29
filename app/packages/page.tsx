
'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Check, Sparkles, Heart, Crown, ArrowRight } from 'lucide-react'

interface Package {
  id: string
  name: string
  eventType: string
  basePrice: number | null
  baseGuestCount: number
  inclusions: string
  isPlaceholder: boolean
}

export default function PackagesPage() {
  const [packages, setPackages] = useState<Package[]>([])
  const [showPrices, setShowPrices] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Fetch packages
    fetch('/api/packages')
      .then((res) => res.json())
      .then((data) => setPackages(data.packages || []))
      .catch((err) => console.error(err))

    // Fetch user
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => setUser(data.user))

    // Fetch SHOW_PACKAGE_PRICES setting
    fetch('/api/settings/public')
      .then((res) => res.json())
      .then((data) => {
        const setting = data.settings?.find((s: { key: string; value: string }) => s.key === 'SHOW_PACKAGE_PRICES')
        setShowPrices(setting?.value === 'true')
      })
      .catch((err) => console.error('Failed to fetch settings:', err))
      .finally(() => setLoading(false))
  }, [])

  const parseInclusions = (jsonString: string): string[] => {
    try {
      return JSON.parse(jsonString)
    } catch {
      return []
    }
  }

  // Get visual styling based on package name
  const getPackageStyles = (name: string) => {
    switch (name.toLowerCase()) {
      case 'blooms':
        return {
          badge: 'bg-emerald-100 text-emerald-800',
          border: 'border-emerald-200',
          accent: 'text-emerald-700',
          icon: Heart,
          description: 'Simple, intimate civil wedding ceremonies. Elegant essentials for a meaningful commitment.',
        }
      case 'sparkle':
        return {
          badge: 'bg-teal-100 text-teal-800',
          border: 'border-teal-200',
          accent: 'text-teal',
          icon: Sparkles,
          description: 'Charming church ceremonies with refined floral accents and coordination.',
        }
      case 'radiance':
        return {
          badge: 'bg-cyan-100 text-cyan-800',
          border: 'border-cyan-300',
          accent: 'text-cyan-700',
          icon: Sparkles,
          description: 'Full church and reception styling with elevated photo, video, and floral production.',
        }
      case 'brilliance':
        return {
          badge: 'bg-teal-100 text-teal-800',
          border: 'border-teal-300 ring-2 ring-teal-300/50 bg-gradient-to-br from-teal-50 via-white to-sage-50',
          accent: 'text-teal-700',
          icon: Crown,
          description: 'The pinnacle of luxury. Comprehensive church and grand reception styling with royal treatment.',
        }
      default:
        return {
          badge: 'bg-gray-100 text-gray-800',
          border: 'border-gray-200',
          accent: 'text-teal',
          icon: Heart,
          description: 'Customized event coordination and styling.',
        }
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={user} />

      {/* Header */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-teal/10 bg-white">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal/10 text-teal">
            All-Inclusive Packages
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-charcoal">
            Signature Event Packages
          </h1>
          <p className="text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
            Each package is crafted for 100 guests and can be fully customized with additional guests and bespoke styling add-ons.
          </p>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-soft animate-pulse space-y-4">
                  <div className="h-6 bg-gray-200 rounded w-1/2" />
                  <div className="h-10 bg-gray-200 rounded w-3/4" />
                  <div className="h-32 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {packages.map((pkg) => {
                const styles = getPackageStyles(pkg.name)
                const Icon = styles.icon
                const inclusions = parseInclusions(pkg.inclusions)

                return (
                  <div
                    key={pkg.id}
                    className={`bg-white rounded-2xl p-6 shadow-soft hover:shadow-soft-hover transition-all flex flex-col relative ${styles.border}`}
                  >
                    {/* Header */}
                    <div className="space-y-3 pb-6 border-b border-gray-100">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${styles.badge}`}>
                          {pkg.eventType}
                        </span>
                        <Icon className={`w-5 h-5 ${styles.accent}`} />
                      </div>

                      <h2 className="font-serif text-2xl font-bold text-charcoal">
                        {pkg.name}
                      </h2>

                      <p className="text-xs text-text-secondary leading-relaxed">
                        {styles.description}
                      </p>

                      <div className="pt-2">
                        {showPrices && pkg.basePrice !== null ? (
                          <>
                            <span className="text-3xl font-serif font-bold text-teal">
                              ₱{pkg.basePrice.toLocaleString()}
                            </span>
                            <span className="text-xs text-text-secondary ml-1">
                              / {pkg.baseGuestCount} guests
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-medium text-text-secondary italic">
                            Price on inquiry
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Inclusions */}
                    <div className="py-6 flex-1 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                        Key Inclusions
                      </p>
                      <ul className="space-y-2.5">
                        {inclusions.slice(0, 7).map((inc, idx) => (
                          <li key={idx} className="flex items-start text-xs text-[#2E3A3B] leading-relaxed">
                            <Check className="w-4 h-4 text-sage shrink-0 mr-2 mt-0.5" />
                            <span className={inc.includes('[PLACEHOLDER]') ? 'text-text-secondary italic' : ''}>
                              {inc.replace('[PLACEHOLDER]', '')}
                            </span>
                          </li>
                        ))}
                        {inclusions.length > 7 && (
                          <li className="text-xs text-teal font-medium pl-6">
                            + {inclusions.length - 7} more inclusions
                          </li>
                        )}
                      </ul>
                    </div>

                    {/* Action Button */}
                    <div className="pt-6 border-t border-gray-100 mt-auto">
                      <Link
                        href={`/packages/${pkg.id}`}
                        className="w-full py-3 px-4 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all flex items-center justify-center space-x-2 shadow-soft"
                      >
                        <span>Customize Package</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}
