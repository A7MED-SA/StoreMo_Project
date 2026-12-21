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

  if (error && !settings) return <p className="rounded-xl border-2 border-red-300 bg-red-50 p-3 font-bold text-red-700">{error}</p>
  if (!settings) return <p className="text-muted">بيحمّل…</p>

  return (
    <section className="max-w-xl">
      <h1 className="font-display text-3xl font-extrabold">إعدادات المتجر</h1>
      <p className="mt-1 text-sm text-muted">البيانات دي بتظهر للعملاء في صفحة الطلب والتواصل.</p>

      <form onSubmit={handleSubmit} className="block-card mt-6 space-y-4 p-5">
        <div>
          <label htmlFor="store-name" className="mb-1.5 block text-sm font-extrabold">اسم المتجر</label>
          <input id="store-name" value={settings.store_name} onChange={(e) => setSettings({ ...settings, store_name: e.target.value })} className="field" />
        </div>
        <div>
          <label htmlFor="wa-number" className="mb-1.5 block text-sm font-extrabold">
            رقم واتساب <span className="font-normal text-muted">(بكود الدولة، مثال 201012345678)</span>
          </label>
          <input id="wa-number" dir="ltr" value={settings.whatsapp_number} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} className="field text-left" />
        </div>
        <div>
          <label htmlFor="vc-number" className="mb-1.5 block text-sm font-extrabold">رقم فودافون كاش</label>
          <input id="vc-number" dir="ltr" value={settings.vodafone_cash_number} onChange={(e) => setSettings({ ...settings, vodafone_cash_number: e.target.value })} className="field text-left" />
        </div>
        <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full border-[3px] border-ink bg-white px-4 py-2 text-sm font-extrabold">
          <input
            type="checkbox"
            checked={settings.vodafone_cash_enabled}
            onChange={(e) => setSettings({ ...settings, vodafone_cash_enabled: e.target.checked })}
            className="h-5 w-5 accent-[#6c2bd9]"
          />
          الدفع بفودافون كاش متاح
        </label>

        {message && <p className="rounded-xl border-2 border-green-300 bg-green-50 p-3 text-sm font-bold text-green-700">{message}</p>}
        {error && <p className="rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}

        <button disabled={saving} className="btn-primary w-full disabled:opacity-50">
          {saving ? 'بيتحفظ…' : 'حفظ'}
        </button>
      </form>
    </section>
  )
}
