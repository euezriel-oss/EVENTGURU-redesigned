'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Sparkles, Heart, Award, Users, Calendar, MapPin, Shield } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={null} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-teal/5 via-white to-sage/5" />
          <div className="absolute inset-0 bg-[url('/pattern.png')] opacity-5" />

          <div className="relative max-w-7xl mx-auto">
            <div className="text-center space-y-6">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold bg-teal/10 text-teal">
                Our Story
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-charcoal leading-tight">
                Founded by <span className="text-teal">Mr. E</span> — Edson Lumajen Azuelo
              </h1>
              <p className="text-lg sm:text-xl text-[#6B7778] max-w-3xl mx-auto leading-relaxed">
                Where every celebration begins with a personal touch. We don't just coordinate events — we craft experiences
                that reflect your unique story, handled with the care and precision of someone who treats every detail as their own.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <Link
                  href="/packages"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 transition-all shadow-soft flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Explore Packages</span>
                </Link>
                <Link
                  href="/contact"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl border-2 border-teal text-teal font-semibold text-sm hover:bg-teal/5 transition-all flex items-center justify-center space-x-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book a Consultation</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Mission & Values */}
        <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              <div className="lg:col-span-2 space-y-8">
                <div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal mb-4">
                    The <span className="text-teal">Personal Touch</span> in Every Event
                  </h2>
                  <p className="text-[#6B7778] leading-relaxed mb-6">
                    Founded and personally styled by <strong className="text-charcoal">Edson Lumajen Azuelo (Mr. E)</strong>,
                    EVENTGURU was born from a simple belief: every celebration deserves to be handled with genuine care,
                    not just professional efficiency.
                  </p>
                  <p className="text-[#6B7778] leading-relaxed mb-6">
                    From intimate civil ceremonies to grand church weddings and milestone celebrations, Mr. E works closely
                    with each celebrant — listening to your vision, understanding your story, and translating it into a
                    seamless experience where you can rest easy knowing everything is handled with care.
                  </p>
                  <p className="text-[#6B7778] leading-relaxed">
                    We coordinate weddings, catering, styling, and milestone events across Bacolod City and beyond.
                    Whether you're planning a romantic garden ceremony or a lavish hotel reception, our signature packages
                    and fully customizable options ensure your day is exactly as you imagined — or better.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-teal/10 space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center">
                        <Heart className="w-6 h-6 text-teal" />
                      </div>
                      <h3 className="font-serif text-xl font-bold text-charcoal">Passion-Driven</h3>
                    </div>
                    <p className="text-sm text-[#6B7778] leading-relaxed">
                      Every event is a labor of love. Mr. E's passion for designing and decorating shines through in every detail.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-teal/10 space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center">
                        <Shield className="w-6 h-6 text-teal" />
                      </div>
                      <h3 className="font-serif text-xl font-bold text-charcoal">Personal Accountability</h3>
                    </div>
                    <p className="text-sm text-[#6B7778] leading-relaxed">
                      You work directly with Mr. E — no handoffs to junior coordinators. Your vision stays intact from consultation to celebration.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-teal/10 space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center">
                        <Sparkles className="w-6 h-6 text-teal" />
                      </div>
                      <h3 className="font-serif text-xl font-bold text-charcoal">Bespoke Styling</h3>
                    </div>
                    <p className="text-sm text-[#6B7778] leading-relaxed">
                      No cookie-cutter templates. Floral designs, staging, lighting, and themes are custom-crafted for each event.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-teal/10 space-y-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center">
                        <Users className="w-6 h-6 text-teal" />
                      </div>
                      <h3 className="font-serif text-xl font-bold text-charcoal">End-to-End Coordination</h3>
                    </div>
                    <p className="text-sm text-[#6B7778] leading-relaxed">
                      From venue sourcing and vendor management to day-of execution — we handle it all so you don't have to.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-teal-50 via-white to-sage-50 border border-teal/20 space-y-6">
                  <div className="flex items-center space-x-3">
                    <Award className="w-7 h-7 text-teal" />
                    <h3 className="font-serif text-2xl font-bold text-charcoal">Our Promise</h3>
                  </div>
                  <blockquote className="text-base sm:text-lg text-[#2E3A3B] italic leading-relaxed border-l-4 border-teal pl-4">
                    "My passion is designing and decorating. I work closely with each celebrant so you can rest easy,
                    knowing everything is handled with care."
                  </blockquote>
                  <cite className="text-sm font-semibold text-teal text-right block">
                    — Edson Lumajen Azuelo (Mr. E)
                  </cite>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-white border border-teal/10 text-center">
                    <p className="font-serif text-3xl font-bold text-teal">500+</p>
                    <p className="text-xs text-[#6B7778] mt-1">Events Coordinated</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-teal/10 text-center">
                    <p className="font-serif text-3xl font-bold text-teal">12+</p>
                    <p className="text-xs text-[#6B7778] mt-1">Years Experience</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-teal/10 text-center">
                    <p className="font-serif text-3xl font-bold text-teal">50+</p>
                    <p className="text-xs text-[#6B7778] mt-1">Trusted Vendors</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white border border-teal/10 text-center">
                    <p className="font-serif text-3xl font-bold text-teal">100%</p>
                    <p className="text-xs text-[#6B7778] mt-1">Client Satisfaction</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Team / Mr. E Spotlight */}
        <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2]">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div className="relative">
                <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gradient-to-br from-teal-100 to-sage-100 border border-teal/20">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-teal/20 flex items-center justify-center">
                      <Sparkles className="w-12 h-12 text-teal" />
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-teal/10 border-4 border-white shadow-lg flex items-center justify-center">
                  <Heart className="w-10 h-10 text-teal" />
                </div>
              </div>
              <div className="space-y-6">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-teal/10 text-teal">
                  Meet the Founder
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                  Edson Lumajen Azuelo — <span className="text-teal">Mr. E</span>
                </h2>
                <p className="text-[#6B7778] leading-relaxed">
                  With over 12 years in the wedding and events industry, Mr. E has built a reputation as Bacolod's go-to
                  coordinator and stylist for couples who want their celebration to feel deeply personal and flawlessly executed.
                </p>
                <p className="text-[#6B7778] leading-relaxed">
                  His approach is simple: listen first, design second, execute with precision. Every couple gets his direct
                  attention — from the first consultation to the final send-off. No detail is too small, no request too specific.
                </p>
                <div className="flex flex-wrap gap-4 pt-4">
                  <Link
                    href="/packages"
                    className="px-6 py-2.5 rounded-lg bg-teal text-white font-medium hover:bg-teal/90 transition-colors"
                  >
                    View Packages
                  </Link>
                  <Link
                    href="/gallery"
                    className="px-6 py-2.5 rounded-lg border-2 border-teal text-teal font-medium hover:bg-teal/5 transition-colors"
                  >
                    See Our Work
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Location & Contact Preview */}
        <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-4 mb-12">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal/10 text-teal">
                Visit Us
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                Office Visits by Appointment
              </h2>
              <p className="text-[#6B7778] max-w-2xl mx-auto leading-relaxed">
                We believe the best planning happens face-to-face. Schedule a consultation to discuss your vision,
                explore styling options, and experience the personal touch that sets EVENTGURU apart.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-teal/10 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-xl bg-teal/10 flex items-center justify-center">
                  <MapPin className="w-7 h-7 text-teal" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-charcoal">Location</h3>
                <p className="text-sm text-[#6B7778]">
                  715 B.S. Aquino Dr., Brgy. Villamonte<br />
                  Bacolod City, Negros Occidental
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-teal/10 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-xl bg-teal/10 flex items-center justify-center">
                  <Calendar className="w-7 h-7 text-teal" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-charcoal">Schedule a Visit</h3>
                <p className="text-sm text-[#6B7778]">
                  By appointment only<br />
                  Monday–Saturday: 9AM–6PM
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-[#FAF7F2] border border-teal/10 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-xl bg-teal/10 flex items-center justify-center">
                  <Shield className="w-7 h-7 text-teal" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-charcoal">Ready to Begin?</h3>
                <Link
                  href="/contact"
                  className="inline-flex items-center text-sm font-medium text-teal hover:text-teal/80 transition-colors"
                >
                  Book a Consultation
                  <Sparkles className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}