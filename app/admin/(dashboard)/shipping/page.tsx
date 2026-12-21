'use client'

import { useEffect, useState } from 'react'
import { deleteShippingRate, listShippingRates, upsertShippingRate } from '@/lib/services/shipping-service'
import type { ShippingRate } from '@/lib/types'
import { TruckIcon } from '@/components/icons'

export default function AdminShippingPage() {
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [fees, setFees] = useState<Record<string, string>>({})
  const [newGov, setNewGov] = useState('')
  const [newFee, setNewFee] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  function apply(data: ShippingRate[]) {
    setRates(data)
    setFees(Object.fromEntries(data.map((r) => [r.governorate, String(r.fee)])))
  }

  useEffect(() => {
    listShippingRates()
      .then(apply)
      .catch(() => setError('مش قدرنا نحمّل أسعار الشحن.'))
  }, [])

  async function save(governorate: string) {
    setError(null)
    setSaved(null)
    try {
      await upsertShippingRate(governorate, Number(fees[governorate] ?? 0))
      setSaved(governorate)
    } catch {
      setError('فشل الحفظ.')
    }
  }

  async function remove(governorate: string) {
    if (!confirm(`حذف شحن ${governorate}؟`)) return
    try {
      await deleteShippingRate(governorate)
      apply(rates.filter((r) => r.governorate !== governorate))
    } catch {
      setError('فشل الحذف.')
    }
  }

  async function addNew(e: React.FormEvent) {
    e.preventDefault()
    if (!newGov.trim() || !newFee) return
    try {
      await upsertShippingRate(newGov.trim(), Number(newFee))
      const updated = rates.filter((r) => r.governorate !== newGov.trim())
      apply([...updated, { governorate: newGov.trim(), fee: Number(newFee) }])
      setNewGov('')
      setNewFee('')
    } catch {
      setError('فشل الإضافة.')
    }
  }

  return (
    <section className="max-w-3xl">
      <h1 className="font-display text-3xl font-extrabold">أسعار الشحن</h1>
      <p className="mt-1 text-sm text-muted">سعر شحن لكل محافظة، بالجنيه المصري.</p>

      {error && <p className="mt-4 rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}

      <form onSubmit={addNew} className="block-card mt-5 flex flex-wrap items-end gap-2 p-4">
        <div className="min-w-40 flex-1">
          <label htmlFor="new-gov" className="mb-1.5 block text-sm font-extrabold">المحافظة</label>
          <input id="new-gov" value={newGov} onChange={(e) => setNewGov(e.target.value)} className="field" />
        </div>
        <div className="w-28">
          <label htmlFor="new-fee" className="mb-1.5 block text-sm font-extrabold">السعر</label>
          <input id="new-fee" type="number" min="0" value={newFee} onChange={(e) => setNewFee(e.target.value)} className="field" />
        </div>
        <button className="btn-primary py-3 text-sm">إضافة</button>
      </form>

      <div className="block-card mt-5 divide-y-2 divide-dashed divide-ink/10 px-4">
        {rates.length === 0 && (
          <p className="flex items-center gap-2 py-6 text-sm text-muted">
            <TruckIcon className="h-5 w-5" />
            مفيش محافظات مضافة.
          </p>
        )}
        {rates.map((r) => (
          <div key={r.governorate} className="flex flex-wrap items-center gap-2 py-3">
            <span className="flex-1 font-bold">{r.governorate}</span>
            <input
              type="number"
              min="0"
              aria-label={`سعر شحن ${r.governorate}`}
              value={fees[r.governorate] ?? ''}
              onChange={(e) => setFees((prev) => ({ ...prev, [r.governorate]: e.target.value }))}
              className="w-24 rounded-lg border-[3px] border-ink px-2 py-1"
            />
            <span className="text-sm text-muted">ج.م</span>
            <button onClick={() => save(r.governorate)} className="rounded-full border-[3px] border-ink bg-brand-soft px-3 py-1 text-sm font-bold text-brand hover:bg-brand hover:text-white">
              {saved === r.governorate ? 'اتحفظ ✓' : 'حفظ'}
            </button>
            <button onClick={() => remove(r.governorate)} className="text-sm font-bold text-red-600 hover:underline">حذف</button>
          </div>
        ))}
      </div>
    </section>
  )
}
