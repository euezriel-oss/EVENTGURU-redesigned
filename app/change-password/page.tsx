'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { KeyRound, Eye, EyeOff, Loader, CheckCircle2, AlertCircle } from 'lucide-react'

export default function ChangePasswordPage() {
  const router = useRouter()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      return
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Failed to update password')
        setLoading(false)
        return
      }

      setSuccess(true)
      setTimeout(() => {
        // Redirect to owner dashboard or client dashboard
        fetch('/api/auth/me', { credentials: 'include' })
          .then((r) => r.json())
          .then((d) => {
            if (d.user?.role === 'MASTER_ADMIN') {
              router.push('/owner/dashboard')
            } else if (d.user?.role === 'SUB_ADMIN') {
              router.push('/sub-admin/dashboard')
            } else {
              router.push('/client/dashboard')
            }
          })
          .catch(() => router.push('/'))
      }, 1500)
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  const handleSkip = () => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.role === 'MASTER_ADMIN') {
          router.push('/owner/dashboard')
        } else if (d.user?.role === 'SUB_ADMIN') {
          router.push('/sub-admin/dashboard')
        } else {
          router.push('/client/dashboard')
        }
      })
      .catch(() => router.push('/'))
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={null} />

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-soft p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-teal/10 rounded-2xl flex items-center justify-center mx-auto text-teal">
                <KeyRound className="w-6 h-6" />
              </div>
              <h1 className="font-serif text-3xl font-bold text-charcoal">
                Update Your Password
              </h1>
              <p className="text-text-secondary text-sm">
                Your account was created with a temporary password. Please set a new password.
              </p>
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-coral shrink-0 mt-0.5" />
                <p className="text-sm text-coral font-medium">{error}</p>
              </div>
            )}

            {success && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start space-x-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <p className="text-sm text-emerald-700 font-medium">
                  Password updated! Redirecting to dashboard...
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Current Password (Optional)
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  placeholder="Temporary password"
                  disabled={loading || success}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  New Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal pr-10"
                    placeholder="At least 6 characters"
                    required
                    disabled={loading || success}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/40 hover:text-charcoal"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Confirm New Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
                  placeholder="Repeat new password"
                  required
                  disabled={loading || success}
                />
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="submit"
                  disabled={loading || success}
                  className="w-full py-3 rounded-xl bg-teal text-white font-semibold text-sm hover:bg-teal/90 disabled:opacity-50 transition-all flex items-center justify-center space-x-2 shadow-soft"
                >
                  {loading && <Loader className="w-4 h-4 animate-spin" />}
                  <span>{loading ? 'Saving...' : 'Set New Password'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  className="w-full py-2.5 rounded-xl border border-gray-200 text-charcoal/70 hover:text-charcoal text-xs font-semibold hover:bg-gray-50 transition-all"
                >
                  Skip for Now & Go to Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
