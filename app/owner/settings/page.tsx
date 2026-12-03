'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { useFeedback } from '@/components/FeedbackProvider'
import {
  Settings,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Users,
  Calendar,
  DollarSign,
  CreditCard,
  Loader,
  Save,
  X,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

interface Setting {
  id: string
  key: string
  value: string
  displayName: string
  description: string
  type: 'boolean' | 'number' | 'string'
  options?: { value: string; label: string }[]
}

type SettingValue = string | boolean | number

export default function OwnerSettingsPage() {
  const { toast } = useFeedback()
  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState(false)
  const [formValues, setFormValues] = useState<Record<string, SettingValue>>({})

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings')
        const data = await res.json()
        setSettings(data.settings)
        setFormValues(
          data.settings.reduce((acc: Record<string, SettingValue>, setting: Setting) => {
            acc[setting.key] = setting.value
            return acc
          }, {} as Record<string, SettingValue>)
        )
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [])

  const handleChange = (key: string, value: SettingValue) => {
    setFormValues((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formValues),
      })
      if (res.ok) {
        setEditing(false)
        const data = await res.json()
        setSettings(data.settings)
        toast('Settings saved.')
      } else {
        const errData = await res.json()
        toast(errData.error || 'Failed to save settings.', 'error')
      }
    } catch (err) {
      console.error(err)
      toast('Network error while saving settings.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const getSettingComponent = (setting: Setting) => {
    switch (setting.type) {
      case 'boolean':
        return (
          <div className="flex items-center space-x-3">
            <input
              type="checkbox"
              id={`setting-${setting.key}`}
              checked={formValues[setting.key] === true || formValues[setting.key] === 'true'}
              onChange={(e) => handleChange(setting.key, e.target.checked)}
              className="h-4 w-4 text-teal focus:ring-teal"
            />
            <label htmlFor={`setting-${setting.key}`} className="text-sm font-medium text-charcoal">
              {setting.displayName}
            </label>
          </div>
        )
      case 'number':
        return (
          <div>
            <input
              type="number"
              id={`setting-${setting.key}`}
              value={String(formValues[setting.key] ?? '')}
              onChange={(e) => handleChange(setting.key, e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              min={0}
            />
          </div>
        )
      case 'string':
        return (
          <div>
            <input
              type="text"
              id={`setting-${setting.key}`}
              value={String(formValues[setting.key] ?? '')}
              onChange={(e) => handleChange(setting.key, e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-teal/20 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
            />
          </div>
        )
      default:
        return null
    }
  }

  const getSettingDisplay = (setting: Setting) => {
    switch (setting.type) {
      case 'boolean':
        return formValues[setting.key] === true || formValues[setting.key] === 'true' ? 'Enabled' : 'Disabled'
      case 'number':
        return formValues[setting.key]
      case 'string':
        return formValues[setting.key]
      default:
        return setting.value
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-6">
        <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-semibold text-teal mb-1">
              <Settings className="w-4 h-4" />
              <span>SYSTEM SETTINGS</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-charcoal">
              Business Configuration
            </h1>
            <p className="text-text-secondary text-sm mt-1">
              Adjust your business settings and preferences.
            </p>
          </div>

          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="px-4 py-2 rounded-xl bg-teal text-white hover:bg-teal/90 text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-soft"
            >
              <Save className="w-4 h-4" />
              <span>Edit Settings</span>
            </button>
          )}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center shadow-soft border border-teal/10">
            <Loader className="w-8 h-8 text-teal animate-spin mx-auto mb-3" />
            <p className="text-charcoal/60 text-sm">Loading settings...</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-teal/10 space-y-6">
            {editing ? (
              <form onSubmit={handleSave} className="space-y-6">
                {settings.map((setting) => (
                  <div key={setting.key} className="space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-charcoal text-sm">
                          {setting.displayName}
                        </h3>
                        <p className="text-xs text-text-secondary">
                          {setting.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2">
                      {getSettingComponent(setting)}
                    </div>
                  </div>
                ))}

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-5 py-2.5 rounded-xl border border-gray-200 text-xs font-semibold text-charcoal hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl bg-teal text-white text-xs font-semibold hover:bg-teal/90 shadow-soft flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>Save Settings</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                {settings.map((setting) => (
                  <div key={setting.key} className="p-4 rounded-xl bg-background border border-teal/10">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-charcoal text-sm">
                          {setting.displayName}
                        </h3>
                        <p className="text-xs text-text-secondary">
                          {setting.description}
                        </p>
                      </div>
                      <div className="text-xs text-charcoal/60">
                        {getSettingDisplay(setting)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
