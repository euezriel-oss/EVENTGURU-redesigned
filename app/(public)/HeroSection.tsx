'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { Wordmark } from '@/components/Wordmark'
import { EditorialImage } from '@/components/EditorialImage'

export function HeroSection() {
  const [glowsPaused, setGlowsPaused] = useState(false)

  return (
    <section className={`eg-hero${glowsPaused ? ' eg-hero--paused' : ''}`} aria-labelledby="landing-title">
      {/* Full-bleed photographic background */}
      <div className="eg-hero-photo" aria-hidden="true">
        <EditorialImage
          src="/images/gallery/long-banquet-table-tall-florals-candelabra.jpg"
          alt="Elegant banquet table with tall floral centerpieces and crystal candelabra"
          fill
          priority
          className="eg-hero-photo-img"
          sizes="100vw"
          style={{ objectFit: 'cover', objectPosition: 'center' }}
        />
        <div className="eg-hero-photo-overlay" />
      </div>

      {/* Subtle ambient glows (brand colors only over dark photo) */}
      <div className="eg-hero-glows" aria-hidden="true">
        <span className="eg-glow eg-glow--cyan" />
        <span className="eg-glow eg-glow--red" />
        <span className="eg-glow eg-glow--green" />
      </div>

      <button
        type="button"
        className="eg-motion-toggle"
        onClick={() => setGlowsPaused((paused) => !paused)}
        aria-label={glowsPaused ? 'Resume background animation' : 'Pause background animation'}
        title={glowsPaused ? 'Resume background animation' : 'Pause background animation'}
      >
        {glowsPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
      </button>

      <div className="eg-hero-content">
        <h1 id="landing-title" className="eg-hero-title">
          <Wordmark size="lg" animate tone="vivid" />
        </h1>
        <p className="eg-hero-copy">
          Personally coordinated weddings and milestone events, beautifully styled by Mr. E in Bacolod City.
        </p>
        <div className="eg-hero-actions">
          <Link href="/register" className="eg-button eg-button--primary">
            Book your event <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link href="/packages" className="eg-button eg-button--light-secondary">
            See packages
          </Link>
        </div>
      </div>
    </section>
  )
}
