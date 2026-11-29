'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { ArrowRight, CheckCircle2, Sparkles, Heart, Calendar } from 'lucide-react'

interface User {
  id: string
  email: string
  role: 'MASTER_ADMIN' | 'SUB_ADMIN' | 'CLIENT'
  firstName: string
  lastName: string
  mustChangePassword?: boolean
  isActive?: boolean
}

export default function Home() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch('/api/auth/me')
        const data = await res.json()
        setUser(data.user)
      } catch (error) {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-teal/20" />
          <p className="mt-4 text-charcoal/60">Loading...</p>
        </div>
      </div>
    )
  }

  // Redirect if already logged in
  if (user) {
    if (user.role === 'MASTER_ADMIN') {
      router.push('/owner/dashboard')
    } else if (user.role === 'SUB_ADMIN') {
      router.push('/sub-admin/dashboard')
    } else {
      router.push('/client/dashboard')
    }
    return null
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={user} />

      {/* Hero Section */}
      <section className="relative py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text & CTA */}
          <div className="space-y-8 lg:space-y-10">
            <div className="space-y-4">
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold text-charcoal leading-tight">
                Seamless & Worthy
              </h1>
              <p className="text-xl sm:text-2xl text-text-secondary font-light">
                Your wedding or milestone event, personally coordinated and beautifully styled by Mr. E in Bacolod City.
              </p>
            </div>

            <p className="text-lg text-text-secondary leading-relaxed max-w-2xl">
              From intimate civil ceremonies to grand church celebrations, every detail is handled with care. Mr. E focuses on what matters most: flawless coordination and stunning styling so you can focus on celebrating.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                href="/packages"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-teal text-white font-semibold text-lg shadow-soft hover:shadow-soft-hover hover:bg-teal/90 transition-all group"
              >
                Explore Packages
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-white text-teal font-semibold text-lg border-2 border-teal shadow-soft hover:shadow-soft-hover transition-all"
              >
                Contact Mr. E
              </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="space-y-1">
                <p className="text-3xl font-serif font-bold text-teal">4</p>
                <p className="text-sm text-text-secondary">Package Tiers</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-serif font-bold text-teal">100+</p>
                <p className="text-sm text-text-secondary">Happy Couples</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-serif font-bold text-teal">15+</p>
                <p className="text-sm text-text-secondary">Years Experience</p>
              </div>
            </div>
          </div>

          {/* Right: Image Showcase */}
          <div className="relative h-96 sm:h-[500px] lg:h-[600px] rounded-2xl overflow-hidden shadow-soft-hover">
            <Image
              src="https://images.unsplash.com/photo-1519741497674-611481863552?w=800&h=800&fit=crop"
              alt="Wedding ceremony with elegant decor"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <div className="bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-soft">
                <p className="text-sm font-medium text-charcoal">
                  "Mr. E's attention to detail made our day absolutely perfect. Everything was seamless!"
                </p>
                <p className="text-xs text-text-secondary mt-2">— Maria & John, 2024</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Mr. E */}
      <section className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-charcoal mb-4">
              Why Choose eventguru?
            </h2>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto">
              Mr. E's personal approach to event coordination ensures your celebration is handled with expertise and care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Sparkles,
                title: 'Expert Styling',
                desc: 'Personalized decor and design that reflects your vision and personality.',
              },
              {
                icon: Calendar,
                title: 'Seamless Coordination',
                desc: 'Every vendor, timeline, and detail orchestrated perfectly so you relax and celebrate.',
              },
              {
                icon: Heart,
                title: 'Personal Touch',
                desc: 'Mr. E works directly with you—changes, adjustments, anything you need.',
              },
              {
                icon: CheckCircle2,
                title: 'All-Inclusive Packages',
                desc: 'Clear pricing from ₱105,000 onwards. Add-ons available for extra touches.',
              },
              {
                icon: Sparkles,
                title: 'Years of Excellence',
                desc: 'Trusted by 100+ celebrants in Bacolod City for weddings, debuts, and events.',
              },
              {
                icon: Heart,
                title: '"Seamless & Worthy"',
                desc: "Every event deserves to be flawless and memorable. That's the Mr. E promise.",
              },
            ].map((feature, idx) => {
              const Icon = feature.icon
              return (
                <div key={idx} className="p-6 rounded-2xl bg-background border border-teal/10 hover:shadow-soft-hover transition-all">
                  <Icon className="w-8 h-8 text-teal mb-3" />
                  <h3 className="font-serif text-xl font-semibold text-charcoal mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-text-secondary leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-charcoal">
            Ready to Plan Your Perfect Celebration?
          </h2>
          <p className="text-xl text-text-secondary">
            Start by exploring our packages, or reach out to Mr. E directly to discuss your vision.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link
              href="/register"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-teal text-white font-semibold text-lg shadow-soft hover:shadow-soft-hover hover:bg-teal/90 transition-all"
            >
              Create an Account & Book
            </Link>
            <a
              href="tel:09771862707"
              className="inline-flex items-center justify-center px-8 py-4 rounded-xl bg-white text-teal font-semibold text-lg border-2 border-teal shadow-soft hover:shadow-soft-hover transition-all"
            >
              Call: 0977 186 2707
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
