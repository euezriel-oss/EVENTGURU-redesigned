'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { AlertCircle, Eye, EyeOff, Loader } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Login failed')
        setLoading(false)
        return
      }

      // Redirect based on role
      if (data.user.role === 'MASTER_ADMIN') {
        router.push('/owner/dashboard')
      } else if (data.user.role === 'SUB_ADMIN') {
        router.push('/sub-admin/dashboard')
      } else {
        router.push('/client/dashboard')
      }
      router.refresh()
    } catch (err) {
      setError('An error occurred. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar user={null} />

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-soft p-8 space-y-6">
            <div className="text-center space-y-2">
              <h1 className="font-serif text-3xl font-bold text-charcoal">
                Welcome Back
              </h1>
              <p className="text-text-secondary">
                Log in to your eventguru account
              </p>
            </div>

            {error && (
              <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-coral shrink-0 mt-0.5" />
                <p className="text-sm text-coral font-medium">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-teal/20 bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all"
                  placeholder="e.g., client@example.com"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-charcoal mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-teal/20 bg-white text-charcoal focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all"
                    placeholder="••••••••"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-charcoal transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-teal text-white font-semibold hover:bg-teal/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
              >
                {loading && <Loader className="w-4 h-4 animate-spin" />}
                <span>{loading ? 'Logging in...' : 'Log In'}</span>
              </button>
            </form>

            <div className="border-t border-gray-200 pt-6">
              <p className="text-center text-text-secondary text-sm">
                Don't have an account?{' '}
                <Link href="/register" className="text-teal font-semibold hover:underline">
                  Create one here
                </Link>
              </p>
            </div>

            {/* Demo Credentials */}
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 space-y-2">
              <p className="text-xs font-semibold text-blue-900">Demo Credentials:</p>
              <p className="text-xs text-blue-800">
                <strong>Owner:</strong> e.eventguru@gmail.com / EventGuru2024!
              </p>
              <p className="text-xs text-blue-800">
                <strong>Client:</strong> client1@example.com / Client123!
              </p>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
