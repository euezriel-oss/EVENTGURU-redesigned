'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { AlertCircle, Eye, EyeOff, Loader } from 'lucide-react'
import { dashboardFor } from '@/lib/routes'

type LoginField = 'email' | 'password'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<LoginField, string>>>({})
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setFormError('')
    const nextErrors: Partial<Record<LoginField, string>> = {}
    if (!email.trim()) nextErrors.email = 'Enter your email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'
    setFieldErrors(nextErrors)
    const firstInvalid = (['email', 'password'] as const).find((field) => nextErrors[field])
    if (firstInvalid) {
      document.getElementById(`login-${firstInvalid}`)?.focus()
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const data = await response.json()
      if (!response.ok) {
        setFormError(data.error || 'We could not log you in. Please try again.')
        return
      }

      const requestedRedirect = new URLSearchParams(window.location.search).get('redirect')
      const localRedirect = requestedRedirect?.startsWith('/') &&
        !requestedRedirect.startsWith('//') && !requestedRedirect.includes('\\')
        ? requestedRedirect
        : null
      router.push(data.user.role === 'CLIENT' && localRedirect ? localRedirect : dashboardFor(data.user.role))
      router.refresh()
    } catch {
      setFormError('We could not reach the server. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar user={null} />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-2xl border border-teal/10 bg-white p-6 shadow-soft sm:p-8">
          <div className="space-y-2 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal">Your planning space</p>
            <h1 className="font-serif text-3xl font-bold text-charcoal">Welcome back</h1>
            <p className="text-text-secondary">Log in to your eventguru account.</p>
          </div>

          {formError && (
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-coral/30 bg-coral/5 p-4" role="alert">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
              <p className="text-sm font-medium text-coral">{formError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-2 block text-sm font-semibold text-charcoal">Email address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => { setEmail(event.target.value); setFieldErrors((current) => ({ ...current, email: undefined })) }}
                className={`min-h-12 w-full rounded-lg border bg-white px-4 py-3 text-charcoal outline-none transition-colors focus:border-teal focus:ring-2 focus:ring-teal/20 ${fieldErrors.email ? 'border-coral' : 'border-teal/20'}`}
                placeholder="client@example.com"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                disabled={loading}
              />
              {fieldErrors.email && <p id="login-email-error" role="alert" className="mt-1.5 text-sm text-coral">{fieldErrors.email}</p>}
            </div>

            <div>
              <label htmlFor="login-password" className="mb-2 block text-sm font-semibold text-charcoal">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setFieldErrors((current) => ({ ...current, password: undefined })) }}
                  className={`min-h-12 w-full rounded-lg border bg-white px-4 py-3 pr-14 text-charcoal outline-none transition-colors focus:border-teal focus:ring-2 focus:ring-teal/20 ${fieldErrors.password ? 'border-coral' : 'border-teal/20'}`}
                  autoComplete="current-password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-background hover:text-charcoal"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  aria-controls="login-password"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
                </button>
              </div>
              {fieldErrors.password && <p id="login-password-error" role="alert" className="mt-1.5 text-sm text-coral">{fieldErrors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-teal px-4 py-3 font-semibold text-white transition-colors hover:bg-teal/90 disabled:cursor-not-allowed disabled:opacity-50">
              {loading && <Loader className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
              <span>{loading ? 'Logging in…' : 'Log in'}</span>
            </button>
          </form>

          <div className="mt-6 border-t border-gray-200 pt-6 text-center text-sm text-text-secondary">
            Don&apos;t have an account?{' '}<Link href="/register" className="inline-flex min-h-11 items-center font-semibold text-teal hover:underline">Create one here</Link>
          </div>
          <p className="mt-5 rounded-lg border border-teal/15 bg-teal/5 p-4 text-xs leading-relaxed text-charcoal">Use the account provided for your demo or event. Temporary passwords must be changed at first login.</p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
