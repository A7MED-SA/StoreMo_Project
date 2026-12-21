'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { cartSubtotal } from '@/lib/domain/totals'
import { createOrder, uploadPaymentProof } from '@/lib/services/order-service'
import { listShippingRates } from '@/lib/services/shipping-service'
import { getStoreSettings } from '@/lib/services/settings-service'
import { useCart } from '@/lib/store/cart'
import type { PaymentMethod, ShippingRate, StoreSettings } from '@/lib/types'

export default function CheckoutPage() {
  const router = useRouter()
  const { items, clear } = useCart()
  const [mounted, setMounted] = useState(false)
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [settings, setSettings] = useState<StoreSettings | null>(null)
  const [governorate, setGovernorate] = useState('')
  const [payment, setPayment] = useState<PaymentMethod>('COD')
  const [proof, setProof] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
    listShippingRates().then(setRates).catch(() => setError('مش قدرنا نحمّل بيانات الشحن.'))
    getStoreSettings().then(setSettings).catch(() => undefined)
  }, [])

  const subtotal = cartSubtotal(items)
  const shipping = Number(rates.find((r) => r.governorate === governorate)?.fee ?? 0)

  if (!mounted) return <p className="p-10 text-muted">بيحمّل…</p>

  if (items.length === 0) {
    return <p className="p-16 text-center text-muted">السلة فاضية. <a href="/products" className="text-brand underline">اتصفح المنتجات</a></p>
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!governorate) return setError('اختار المحافظة.')
    if (payment === 'VODAFONE_CASH' && !proof) return setError('ارفع صورة إثبات التحويل.')
    setSubmitting(true)

    const form = new FormData(e.currentTarget)
    try {
      let proofPath: string | undefined
      if (payment === 'VODAFONE_CASH' && proof) proofPath = await uploadPaymentProof(proof)

      const result = await createOrder({
        customer_name: String(form.get('name') ?? ''),
        phone: String(form.get('phone') ?? ''),
        governorate,
        address: String(form.get('address') ?? ''),
        notes: String(form.get('notes') ?? ''),
        payment_method: payment,
        payment_proof_url: proofPath,
        items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
      })

      clear()
      sessionStorage.setItem('store-mo-last-order', JSON.stringify(result))
      router.push('/order-success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصل خطأ، حاول تاني.')
    } finally {
      setSubmitting(false)
    }
  }

  const field = 'w-full rounded-xl border border-brand/20 bg-white px-4 py-3 focus:border-brand focus:outline-none'

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">إتمام الطلب</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input name="name" required placeholder="الاسم بالكامل" className={field} />
        <input name="phone" required placeholder="رقم الموبايل / واتساب" inputMode="tel"
          pattern="01[0-9]{9}" title="رقم موبايل مصري 11 رقم يبدأ بـ 01"
          className={field} />
        <select value={governorate} onChange={(e) => setGovernorate(e.target.value)} required className={field}>
          <option value="">اختار المحافظة</option>
          {rates.map((r) => <option key={r.governorate} value={r.governorate}>{r.governorate} (+{r.fee} ج.م شحن)</option>)}
        </select>
        <textarea name="address" required rows={2} placeholder="العنوان بالتفصيل" className={field} />
        <textarea name="notes" rows={2} placeholder="ملاحظات (اختياري)" className={field} />

        <div>
          <p className="mb-2 font-bold">طريقة الدفع</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => setPayment('COD')}
              className={`rounded-2xl border p-4 text-right font-bold ${payment === 'COD' ? 'border-brand bg-brand-soft' : 'border-brand/20 bg-white'}`}>
              💵 الدفع عند الاستلام
            </button>
            <button type="button" onClick={() => setPayment('VODAFONE_CASH')}
              className={`rounded-2xl border p-4 text-right font-bold ${payment === 'VODAFONE_CASH' ? 'border-brand bg-brand-soft' : 'border-brand/20 bg-white'}`}>
              📱 فودافون كاش
            </button>
          </div>
        </div>

        {payment === 'VODAFONE_CASH' && (
          <div className="rounded-2xl border border-brand/20 bg-brand-soft p-4 text-sm">
            <p className="font-bold">حوّل المبلغ على: {settings?.vodafone_cash_number || '—'}</p>
            <p className="mt-1 text-muted">بعد التحويل ارفع صورة الإثبات (سكرين شوت التحويل).</p>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProof(e.target.files?.[0] ?? null)}
              className="mt-3 block w-full text-sm"
            />
          </div>
        )}

        <div className="rounded-2xl bg-white p-5 ring-1 ring-brand/10">
          <div className="flex justify-between"><span>المنتجات</span><span>{subtotal} ج.م</span></div>
          <div className="mt-1 flex justify-between"><span>الشحن</span><span>{governorate ? `${shipping} ج.م` : '—'}</span></div>
          <div className="mt-3 flex justify-between border-t border-brand/10 pt-3 text-lg font-extrabold">
            <span>الإجمالي</span><span className="text-brand">{subtotal + shipping} ج.م</span>
          </div>
        </div>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

        <button disabled={submitting}
          className="w-full rounded-full bg-brand py-3 font-bold text-white hover:bg-brand/90 disabled:opacity-50">
          {submitting ? 'بيتم إرسال الطلب…' : 'تأكيد الطلب'}
        </button>
      </form>
    </section>
  )
}
