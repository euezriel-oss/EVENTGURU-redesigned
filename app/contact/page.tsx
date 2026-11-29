'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { MapPin, Phone, Mail, Facebook, Calendar, Clock, Sparkles, Heart, CheckCircle, Loader, Send } from 'lucide-react'

export default function ContactPage() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    eventType: '',
    eventDate: '',
    guestCount: '',
    message: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      // In a real implementation, this would send to an API endpoint
      // For now, simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))

      // Log the inquiry (in production, send to API/database)
      console.log('New inquiry:', formData)

      setSuccess(true)
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        eventType: '',
        eventDate: '',
        guestCount: '',
        message: '',
      })
    } catch {
      setError('Failed to send inquiry. Please try again or contact us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={null} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-teal/5 via-white to-sage/5" />
          <div className="absolute inset-0 bg-[url('/pattern.png')] opacity-5" />

          <div className="relative max-w-7xl mx-auto">
            <div className="text-center space-y-6">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold bg-teal/10 text-teal">
                Let's Connect
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-charcoal leading-tight">
                Start Your <span className="text-teal">Journey</span> with Mr. E
              </h1>
              <p className="text-lg sm:text-xl text-[#6B7778] max-w-3xl mx-auto leading-relaxed">
                Every great celebration begins with a conversation. Share your vision, and let's craft something
                beautiful together. Office visits by appointment — we'd love to meet you.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Info & Form */}
        <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
              {/* Contact Info */}
              <div className="lg:col-span-1 space-y-8">
                <div className="space-y-6">
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                    Visit or Inquire
                  </h2>
                  <p className="text-[#6B7778] leading-relaxed">
                    We believe the best planning happens face-to-face. Schedule a consultation to discuss your vision,
                    explore styling options, and experience the personal touch that sets EVENTGURU apart.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start space-x-4 p-4 rounded-xl bg-white border border-teal/10 shadow-soft">
                    <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center shrink-0">
                      <MapPin className="w-6 h-6 text-teal" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-charcoal">Our Studio</h3>
                      <p className="text-sm text-[#6B7778] mt-1">
                        715 B.S. Aquino Dr., Brgy. Villamonte<br />
                        Bacolod City, Negros Occidental 6100
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 rounded-xl bg-white border border-teal/10 shadow-soft">
                    <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center shrink-0">
                      <Phone className="w-6 h-6 text-teal" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-charcoal">Phone</h3>
                      <a href="tel:09771862707" className="text-sm text-[#6B7778] hover:text-teal transition-colors mt-1 block">
                        0977 186 2707
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 rounded-xl bg-white border border-teal/10 shadow-soft">
                    <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center shrink-0">
                      <Mail className="w-6 h-6 text-teal" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-charcoal">Email</h3>
                      <a href="mailto:e.eventguru@gmail.com" className="text-sm text-[#6B7778] hover:text-teal transition-colors mt-1 block">
                        e.eventguru@gmail.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 rounded-xl bg-white border border-teal/10 shadow-soft">
                    <div className="w-12 h-12 rounded-xl bg-teal/10 flex items-center justify-center shrink-0">
                      <Facebook className="w-6 h-6 text-teal" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-charcoal">Facebook</h3>
                      <p className="text-sm text-[#6B7778] mt-1">
                        Mr. E - The EventGuru Coordinator & Stylist
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gradient-to-br from-teal-50 to-sage-50 border border-teal/20 space-y-3">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-teal" />
                    <span className="text-sm font-semibold text-charcoal">Office Hours</span>
                  </div>
                  <div className="ml-8 space-y-1 text-sm text-[#6B7778]">
                    <div className="flex justify-between">
                      <span>Monday – Saturday</span>
                      <span className="font-medium">9:00 AM – 6:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sunday</span>
                      <span className="font-medium">By appointment only</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Holidays</span>
                      <span className="font-medium">By appointment only</span>
                    </div>
                  </div>
                  <p className="text-xs text-teal mt-2">Office visits by appointment only</p>
                </div>
              </div>

              {/* Contact Form */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10">
                  <div className="space-y-4 mb-8">
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal">
                      Send Us a Message
                    </h2>
                    <p className="text-[#6B7778] leading-relaxed">
                      Tell us about your event. We'll respond within 24 hours to schedule your consultation.
                    </p>
                  </div>

                  {success && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 mb-6 flex items-start space-x-3 animate-fade-in">
                      <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-emerald-800">Message Sent!</p>
                        <p className="text-sm text-emerald-700 mt-1">
                          Thank you for reaching out. Mr. E will personally review your inquiry and get back to you within 24 hours.
                        </p>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 mb-6 flex items-start space-x-3 animate-fade-in">
                      <Sparkles className="w-5 h-5 text-coral shrink-0 mt-0.5" />
                      <p className="text-sm text-coral font-medium">{error}</p>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="firstName" className="block text-xs font-semibold text-charcoal mb-1.5">
                          First Name *
                        </label>
                        <input
                          type="text"
                          id="firstName"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                          placeholder="Edson"
                        />
                      </div>
                      <div>
                        <label htmlFor="lastName" className="block text-xs font-semibold text-charcoal mb-1.5">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          id="lastName"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                          placeholder="Azuelo"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label htmlFor="email" className="block text-xs font-semibold text-charcoal mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                          placeholder="e.eventguru@gmail.com"
                        />
                      </div>
                      <div>
                        <label htmlFor="phone" className="block text-xs font-semibold text-charcoal mb-1.5">
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                          placeholder="0977 186 2707"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div>
                        <label htmlFor="eventType" className="block text-xs font-semibold text-charcoal mb-1.5">
                          Event Type
                        </label>
                        <select
                          id="eventType"
                          name="eventType"
                          value={formData.eventType}
                          onChange={handleChange}
                          className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all bg-white"
                        >
                          <option value="">Select event type</option>
                          <option value="civil">Civil Wedding</option>
                          <option value="church">Church Wedding</option>
                          <option value="debut">Debut / 18th Birthday</option>
                          <option value="corporate">Corporate Event</option>
                          <option value="anniversary">Anniversary / Milestone</option>
                          <option value="other">Other Celebration</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="eventDate" className="block text-xs font-semibold text-charcoal mb-1.5">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          id="eventDate"
                          name="eventDate"
                          value={formData.eventDate}
                          onChange={handleChange}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                        />
                      </div>
                      <div>
                        <label htmlFor="guestCount" className="block text-xs font-semibold text-charcoal mb-1.5">
                          Est. Guest Count
                        </label>
                        <input
                          type="number"
                          id="guestCount"
                          name="guestCount"
                          value={formData.guestCount}
                          onChange={handleChange}
                          min="10"
                          max="1000"
                          className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                          placeholder="100"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-xs font-semibold text-charcoal mb-1.5">
                        Tell Us About Your Vision *
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="w-full px-4 py-3 rounded-lg border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal transition-all resize-none"
                        placeholder="Describe your dream celebration — theme, colors, special requests, venue ideas, or anything else you'd like Mr. E to know..."
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 disabled:opacity-50 transition-all shadow-soft flex items-center justify-center space-x-2"
                    >
                      {submitting && <Loader className="w-5 h-5 animate-spin" />}
                      <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                      <Send className="w-5 h-5" />
                    </button>

                    <p className="text-xs text-[#6B7778] text-center">
                      By submitting, you agree to be contacted regarding your inquiry. We respect your privacy.
                    </p>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2] border-t border-teal/10">
          <div className="max-w-3xl mx-auto">
            <div className="text-center space-y-4 mb-12">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-teal/10 text-teal">
                Common Questions
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                Frequently Asked
              </h2>
            </div>

            <div className="space-y-4">
              {[
                {
                  q: 'How far in advance should I book?',
                  a: 'We recommend booking 6–12 months in advance for peak wedding months (December, February, April, June). For other events, 3–6 months is ideal. However, we do accommodate shorter timelines when availability permits — just ask!'
                },
                {
                  q: 'Do you offer payment plans?',
                  a: 'Yes. A 30% down payment secures your date upon Mr. E\'s approval. The remaining balance can be paid in installments leading up to your event. We accept GCash, bank transfer, and cash on visit.'
                },
                {
                  q: 'Can I customize a package?',
                  a: 'Absolutely. Every package is fully customizable — guest count, add-on services, styling details, and more. Mr. E works with you to tailor every aspect to your vision and budget.'
                },
                {
                  q: 'What areas do you serve?',
                  a: 'We\'re based in Bacolod City and serve all of Negros Occidental. For events outside the area, travel fees may apply. Contact us to discuss your specific location.'
                },
                {
                  q: 'Do you provide catering?',
                  a: 'Yes, we coordinate with trusted catering partners for all our packages. From buffet to plated dining, we\'ll match you with the right caterer for your guest count and preferences.'
                },
              ].map((faq, idx) => (
                <details
                  key={idx}
                  className="group bg-white rounded-xl border border-teal/10 overflow-hidden"
                >
                  <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                    <h3 className="font-semibold text-charcoal pr-4">{faq.q}</h3>
                    <Sparkles className="w-5 h-5 text-teal shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-5 text-[#6B7778] leading-relaxed animate-slide-down">
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}