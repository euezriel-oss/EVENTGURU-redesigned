'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Shield, Plus, Edit, Trash2, Check, X, Sparkles, AlertCircle, Loader } from 'lucide-react'

interface PackageItem {
  id: string
  name: string
  eventType: string
  basePrice: number | null
  baseGuestCount: number
  inclusions: string
  isPlaceholder: boolean
  isActive: boolean
}

interface User {
  email: string
  role: 'MASTER_ADMIN' | 'CLIENT'
  firstName: string
  lastName: string
  mustChangePassword?: boolean
}

export default function OwnerPackagesPage() {
  const [packages, setPackages] = useState<PackageItem[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // Form state
  const [name, setName] = useState('')
  const [eventType, setEventType] = useState('CHURCH')
  const [basePrice, setBasePrice] = useState('')
  const [baseGuestCount, setBaseGuestCount] = useState('100')
  const [inclusionsText, setInclusionsText] = useState('')
  const [isPlaceholder, setIsPlaceholder] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const fetchPackages = async () => {
    try {
      const res = await fetch('/api/packages')
      const data = await res.json()
      setPackages(data.packages || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Fetch user session
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (!data.user || data.user.role !== 'MASTER_ADMIN') {
          window.location.href = '/login'
          return
        }
        setUser(data.user)
      })
      .catch(() => window.location.href = '/login')

    fetchPackages()
  }, [])

  const handleOpenCreate = () => {
    setEditingId(null)
    setName('')
    setEventType('CHURCH')
    setBasePrice('')
    setBaseGuestCount('100')
    setInclusionsText('Inclusion 1\nInclusion 2\nInclusion 3')
    setIsPlaceholder(false)
    setModalOpen(true)
  }

  const handleOpenEdit = (pkg: PackageItem) => {
    setEditingId(pkg.id)
    setName(pkg.name)
    setEventType(pkg.eventType)
    setBasePrice(pkg.basePrice !== null ? String(pkg.basePrice) : '')
    setBaseGuestCount(String(pkg.baseGuestCount))
    let incList = []
    try {
      incList = JSON.parse(pkg.inclusions)
    } catch {
      incList = [pkg.inclusions]
    }
    setInclusionsText(Array.isArray(incList) ? incList.join('\n') : incList)
    setIsPlaceholder(pkg.isPlaceholder)
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    const inclusionsArray = inclusionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      name,
      eventType,
      basePrice: basePrice !== '' ? parseFloat(basePrice) : null,
      baseGuestCount: parseInt(baseGuestCount, 10),
      inclusions: JSON.stringify(inclusionsArray),
      isPlaceholder,
    }

    try {
      let res
      if (editingId) {
        res = await fetch(`/api/packages/${editingId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/packages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }

      if (res.ok) {
        setModalOpen(false)
        await fetchPackages()
      } else {
        alert('Failed to save package.')
      }
    } catch (err) {
      alert('Error saving package.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate this package?')) return
    try {
      const res = await fetch(`/api/packages/${id}`, { method: 'DELETE' })
      if (res.ok) {
        await fetchPackages()
      } else {
        alert('Failed to deactivate package.')
      }
    } catch {
      alert('Error deleting package.')
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-teal/20" />
          <p className="mt-4 text-charcoal/60">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <Shield className="w-4 h-4" />
              <span>CATALOG MANAGEMENT</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Event Packages Catalog
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Configure Blooms, Sparkle, Radiance, Brilliance, or create custom packages. Mark price placeholders [PLACEHOLDER] as needed.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-5 py-2.5 rounded-xl bg-teal text-white hover:bg-teal/90 font-semibold text-sm transition-all shadow-soft flex items-center space-x-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Package</span>
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
            <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
            <p className="text-charcoal/60 text-sm">Loading packages...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {packages.map((pkg) => {
              let incs: string[] = []
              try {
                incs = JSON.parse(pkg.inclusions)
              } catch {
                incs = [pkg.inclusions]
              }

              return (
                <div
                  key={pkg.id}
                  className={`bg-white rounded-2xl p-6 shadow-soft border flex flex-col justify-between space-y-4 transition-all ${
                    pkg.isActive ? 'border-teal/20' : 'border-gray-200 opacity-60 bg-gray-50'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal/10 text-teal">
                          {pkg.eventType}
                        </span>
                        <h3 className="font-serif text-2xl font-bold text-charcoal mt-1">
                          {pkg.name}
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="font-serif text-xl font-bold text-teal">
                          {pkg.basePrice !== null ? `₱${pkg.basePrice.toLocaleString()}` : '[PLACEHOLDER]'}
                        </p>
                        <p className="text-[11px] text-text-secondary">Base for {pkg.baseGuestCount} pax</p>
                      </div>
                    </div>

                    {pkg.isPlaceholder && (
                      <span className="inline-block px-2.5 py-0.5 rounded text-[10px] bg-amber-100 text-amber-800 font-semibold">
                        Price Marked as Placeholder
                      </span>
                    )}

                    <div className="space-y-1 pt-2 border-t border-gray-100">
                      <p className="text-xs font-semibold text-charcoal">Key Inclusions:</p>
                      <ul className="text-xs text-text-secondary space-y-1 list-disc list-inside max-h-32 overflow-y-auto">
                        {incs.map((inc, i) => (
                          <li key={i} className="truncate">{inc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleOpenEdit(pkg)}
                      className="px-3.5 py-2 rounded-xl bg-teal/10 text-teal hover:bg-teal hover:text-white font-semibold text-xs transition-all flex items-center space-x-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      className="px-3.5 py-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 font-semibold text-xs transition-all flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Deactivate</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      {/* Package Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-charcoal/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="font-serif text-2xl font-bold text-charcoal">
                {editingId ? 'Edit Event Package' : 'Create New Event Package'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-charcoal/40 hover:text-charcoal">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Package Name *</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Blooms, Sparkle..."
                    className="w-full px-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Event Type *</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-white"
                  >
                    <option value="CHURCH">Church Wedding</option>
                    <option value="CIVIL">Civil Wedding</option>
                    <option value="OTHER">Other Milestone</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Base Price (PHP) [Leave blank for placeholder]</label>
                  <input
                    type="number"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="e.g. 150000"
                    className="w-full px-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Base Guest Count *</label>
                  <input
                    type="number"
                    value={baseGuestCount}
                    onChange={(e) => setBaseGuestCount(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Inclusions (One per line) *
                </label>
                <textarea
                  value={inclusionsText}
                  onChange={(e) => setInclusionsText(e.target.value)}
                  rows={6}
                  placeholder="Enter each inclusion on a separate line..."
                  className="w-full p-3 rounded-xl border border-teal/20 text-xs focus:outline-none focus:ring-2 focus:ring-teal"
                  required
                />
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="isPlaceholder"
                  checked={isPlaceholder}
                  onChange={(e) => setIsPlaceholder(e.target.checked)}
                  className="w-4 h-4 text-teal rounded border-teal/20 focus:ring-teal"
                />
                <label htmlFor="isPlaceholder" className="text-xs font-semibold text-charcoal">
                  Mark price as placeholder ([PLACEHOLDER])
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-charcoal hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-teal text-white text-xs font-semibold hover:bg-teal/90 shadow-soft flex items-center space-x-2 disabled:opacity-50"
                >
                  {submitting && <Loader className="w-4 h-4 animate-spin" />}
                  <span>{editingId ? 'Save Changes' : 'Create Package'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
