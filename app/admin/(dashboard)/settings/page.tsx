'use client'

import { useEffect, useState } from 'react'
import { getStoreSettings, updateStoreSettings } from '@/lib/services/settings-service'
import type { StoreSettings } from '@/lib/types'

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getStoreSettings()
      .then(setSettings)
      .catch(() => setError('مش قدرنا نحمّل الإعدادات.'))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!settings) return
    setSaving(true)
    setMessage(null)
    setError(null)
    try {
      await updateStoreSettings(settings)
      setMessage('اتحفظت الإعدادات ✓')
    } catch {
      setError('فشل الحفظ.')
    } finally {
      setSaving(false)
    }
  }

  if (error && !settings) return <p className="text-red-600">{error}</p>
  if (!settings) return <p className="text-muted">بيحمّل…</p>

  const field = 'mt-1 w-full rounded-xl border border-brand/20 bg-white px-4 py-2.5 focus:border-brand focus:outline-none'

  return (
    <section className="max-w-xl">
      <h1 className="text-2xl font-extrabold">إعدادات المتجر</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold">
          اسم المتجر
          <input value={settings.store_name} onChange={(e) => setSettings({ ...settings, store_name: e.target.value })} className={field} />
        </label>
        <label className="block text-sm font-semibold">
          رقم واتساب (بكود الدولة، مثال 201012345678)
          <input dir="ltr" value={settings.whatsapp_number} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className={field} />
        </label>
        <label className="block text-sm font-semibold">
          رقم فودافون كاش
          <input dir="ltr" value={settings.vodafone_cash_number} onChange={(e) => setSettings({ ...settings, vodafone_cash_number: e.target.value })} className={field} />
        </label>

        {message && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <button disabled={saving} className="rounded-full bg-brand px-8 py-3 font-bold text-white disabled:opacity-50">
          {saving ? 'بيتحفظ…' : 'حفظ'}
        </button>
      </form>
    </section>
  )
}
