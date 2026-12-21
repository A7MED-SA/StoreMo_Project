'use client'

import { useEffect, useState } from 'react'
import { deleteShippingRate, listShippingRates, upsertShippingRate } from '@/lib/services/shipping-service'
import type { ShippingRate } from '@/lib/types'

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
      <h1 className="text-2xl font-extrabold">أسعار الشحن</h1>
      <p className="mt-1 text-sm text-muted">سعر شحن لكل محافظة، بالجنيه المصري.</p>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      <form onSubmit={addNew} className="mt-5 flex flex-wrap gap-2">
        <input value={newGov} onChange={(e) => setNewGov(e.target.value)} placeholder="اسم المحافظة" className="flex-1 rounded-xl border border-brand/20 bg-white px-4 py-2" />
        <input type="number" min="0" value={newFee} onChange={(e) => setNewFee(e.target.value)} placeholder="السعر" className="w-28 rounded-xl border border-brand/20 bg-white px-4 py-2" />
        <button className="rounded-xl bg-brand px-5 py-2 font-bold text-white">إضافة</button>
      </form>

      <div className="mt-5 divide-y divide-brand/10 rounded-2xl bg-white ring-1 ring-brand/10">
        {rates.map((r) => (
          <div key={r.governorate} className="flex items-center gap-3 p-3">
            <span className="flex-1 font-semibold">{r.governorate}</span>
            <input
              type="number"
              min="0"
              value={fees[r.governorate] ?? ''}
              onChange={(e) => setFees((prev) => ({ ...prev, [r.governorate]: e.target.value }))}
              className="w-24 rounded-lg border border-brand/20 px-2 py-1"
            />
            <span className="text-sm text-muted">ج.م</span>
            <button onClick={() => save(r.governorate)} className="rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">
              {saved === r.governorate ? 'اتحفظ ✓' : 'حفظ'}
            </button>
            <button onClick={() => remove(r.governorate)} className="text-sm text-red-600">حذف</button>
          </div>
        ))}
      </div>
    </section>
  )
}
