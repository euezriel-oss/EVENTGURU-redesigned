'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Sparkles, Heart, Search, ChevronLeft, ChevronRight, X, Expand } from 'lucide-react'

interface GalleryImage {
  id: number
  title: string
  category: string
  imageUrl: string
  description: string
}

const galleryImages: GalleryImage[] = [
  {
    id: 1,
    title: 'Blooms Civil Ceremony',
    category: 'Civil Wedding',
    imageUrl: '/gallery/blooms-ceremony.jpg',
    description: 'Intimate civil wedding with elegant floral arrangements'
  },
  {
    id: 2,
    title: 'Brilliance Church Arch',
    category: 'Church Wedding',
    imageUrl: '/gallery/brilliance-arch.jpg',
    description: 'Grand church arch with cascading florals and candlelight'
  },
  {
    id: 3,
    title: 'Radiance Reception Styling',
    category: 'Reception',
    imageUrl: '/gallery/radiance-reception.jpg',
    description: 'Full reception styling with thematic backdrop and lighting'
  },
  {
    id: 4,
    title: 'Sparkle Aisle Decor',
    category: 'Church Wedding',
    imageUrl: '/gallery/sparkle-aisle.jpg',
    description: 'Refined aisle decorations with petals and lanterns'
  },
  {
    id: 5,
    title: 'Bridal Bouquet Collection',
    category: 'Floral Design',
    imageUrl: '/gallery/bridal-bouquets.jpg',
    description: 'Custom bridal bouquets for every wedding style'
  },
  {
    id: 6,
    title: 'Ceiling Treatment & Lighting',
    category: 'Reception',
    imageUrl: '/gallery/ceiling-lighting.jpg',
    description: 'Dramatic ceiling treatments with moving heads and smoke'
  },
  {
    id: 7,
    title: 'Cake & Dessert Table',
    category: 'Styling Details',
    imageUrl: '/gallery/cake-table.jpg',
    description: 'Three-layer cake with coordinated dessert table styling'
  },
  {
    id: 8,
    title: 'Perfume Bar Experience',
    category: 'Unique Touches',
    imageUrl: '/gallery/perfume-bar.jpg',
    description: 'Interactive perfume bar with 100 custom bottles'
  },
  {
    id: 9,
    title: 'Wedding Doves Release',
    category: 'Special Moments',
    imageUrl: '/gallery/wedding-doves.jpg',
    description: 'Symbolic dove release ceremony coordination'
  },
  {
    id: 10,
    title: 'Photo Booth & LED Wall',
    category: 'Entertainment',
    imageUrl: '/gallery/photobooth.jpg',
    description: 'Unlimited photo booth with LED wall backdrop'
  },
  {
    id: 11,
    title: 'Entourage Gowns & Suits',
    category: 'Styling Details',
    imageUrl: '/gallery/entourage.jpg',
    description: 'Coordinated entourage styling for 14 persons'
  },
  {
    id: 12,
    title: 'Professional Host & PA',
    category: 'Coordination',
    imageUrl: '/gallery/host-pa.jpg',
    description: 'Full program coordination with professional hosting'
  },
]

const categories = ['All', 'Civil Wedding', 'Church Wedding', 'Reception', 'Floral Design', 'Styling Details', 'Unique Touches', 'Special Moments', 'Entertainment', 'Coordination']

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [lightboxOpen, setLightboxOpen] = useState<GalleryImage | null>(null)

  const filteredImages = selectedCategory === 'All'
    ? galleryImages
    : galleryImages.filter(img => img.category === selectedCategory)

  const openLightbox = (image: GalleryImage) => setLightboxOpen(image)
  const closeLightbox = () => setLightboxOpen(null)
  const navigateLightbox = (direction: 'prev' | 'next') => {
    if (!lightboxOpen) return
    const currentIndex = filteredImages.findIndex(img => img.id === lightboxOpen.id)
    const nextIndex = direction === 'next'
      ? (currentIndex + 1) % filteredImages.length
      : (currentIndex - 1 + filteredImages.length) % filteredImages.length
    setLightboxOpen(filteredImages[nextIndex])
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={null} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white border-b border-teal/10">
          <div className="max-w-7xl mx-auto text-center space-y-6">
            <span className="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold bg-teal/10 text-teal">
              Styling Gallery
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-charcoal leading-tight">
              Our Work <span className="text-teal">Speaks</span>
            </h1>
            <p className="text-lg text-[#6B7778] max-w-2xl mx-auto leading-relaxed">
              Every celebration tells a story. Browse through our portfolio of weddings, milestone events,
              and custom styling — each crafted with the personal touch that defines EVENTGURU.
            </p>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 bg-white border-b border-teal/10 sticky top-20 z-10">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-2 overflow-x-auto pb-4 -mx-4 px-4">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-teal text-white shadow-soft'
                      : 'text-[#6B7778] hover:text-teal hover:bg-teal/5'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
              {filteredImages.map((image) => (
                <article
                  key={image.id}
                  className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-gray-100 cursor-pointer"
                  onClick={() => openLightbox(image)}
                >
                  {/* Placeholder gradient while image loads */}
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-sage-50" />

                  <Image
                    src={image.imageUrl}
                    alt={image.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  />

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-teal text-white mb-2">
                        {image.category}
                      </span>
                      <h3 className="font-serif text-lg font-bold text-white mb-1">{image.title}</h3>
                      <p className="text-sm text-white/80 line-clamp-1">{image.description}</p>
                    </div>
                  </div>

                  {/* View Icon */}
                  <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    <Expand className="w-5 h-5 text-charcoal" />
                  </div>
                </article>
              ))}
            </div>

            {filteredImages.length === 0 && (
              <div className="text-center py-16">
                <Sparkles className="w-12 h-12 mx-auto text-teal/30 mb-4" />
                <p className="text-[#6B7778]">No images found in this category</p>
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#FAF7F2] border-t border-teal/10">
          <div className="max-w-7xl mx-auto text-center space-y-6">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
              Ready to Create Your Own Story?
            </h2>
            <p className="text-lg text-[#6B7778] max-w-2xl mx-auto leading-relaxed">
              Let's bring your vision to life. Schedule a consultation with Mr. E to discuss your dream celebration.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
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
                <Heart className="w-4 h-4" />
                <span>Book a Consultation</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <button
            onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
            className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); navigateLightbox('prev'); }}
            className="absolute left-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors hidden sm:block z-10"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); navigateLightbox('next'); }}
            className="absolute right-4 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors hidden sm:block z-10"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="max-w-5xl max-h-[90vh] w-full relative">
            <Image
              src={lightboxOpen.imageUrl}
              alt={lightboxOpen.title}
              fill
              className="object-contain rounded-lg"
              priority
              sizes="90vw"
            />
            <div className="mt-4 text-center text-white">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-teal text-white mb-2">
                {lightboxOpen.category}
              </span>
              <h3 className="font-serif text-xl font-bold mb-1">{lightboxOpen.title}</h3>
              <p className="text-white/80">{lightboxOpen.description}</p>
            </div>
          </div>

          {/* Mobile swipe indicators */}
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 sm:hidden">
            <button
              onClick={(e) => { e.stopPropagation(); navigateLightbox('prev'); }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); navigateLightbox('next'); }}
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}