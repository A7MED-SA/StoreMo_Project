'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { cartSubtotal } from '@/lib/domain/totals'
import { createOrder, uploadPaymentProof } from '@/lib/services/order-service'
import { listShippingRates } from '@/lib/services/shipping-service'
import { getStoreSettings } from '@/lib/services/settings-service'
import { useCart } from '@/lib/store/cart'
import type { PaymentMethod, ShippingRate, StoreSettings } from '@/lib/types'
import { CashIcon, CheckIcon, UploadIcon, WalletIcon } from '@/components/icons'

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
  const walletDisabled = settings ? !settings.vodafone_cash_enabled : false

  useEffect(() => {
    if (walletDisabled && payment === 'VODAFONE_CASH') setPayment('COD')
  }, [walletDisabled, payment])

  if (!mounted) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div className="block-card-flat h-64 animate-pulse bg-brand-soft/60" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="block-card p-10">
          <p className="font-display text-2xl font-extrabold">السلة فاضية</p>
          <p className="mt-2 text-muted">ضيف قطعة عشان تكمل الطلب.</p>
          <Link href="/products" className="btn-primary mt-6">اتصفح المنتجات</Link>
        </div>
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!governorate) return setError('اختار المحافظة.')
    if (walletDisabled && payment === 'VODAFONE_CASH') return setError('الدفع بفودافون كاش متوقف حاليًا.')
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

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-4xl font-extrabold">إتمام الطلب</h1>
      <p className="mt-2 text-muted">دخّل بياناتك، واختار طريقة الدفع، وإحنا نتولى الباقي.</p>

      <form onSubmit={handleSubmit} className="mt-8 grid items-start gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <div className="block-card p-5">
            <h2 className="font-display text-xl font-extrabold">بيانات التوصيل</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label htmlFor="name" className="mb-1.5 block text-sm font-extrabold">الاسم بالكامل</label>
                <input id="name" name="name" required className="field" />
              </div>
              <div className="sm:col-span-1">
                <label htmlFor="phone" className="mb-1.5 block text-sm font-extrabold">رقم الموبايل / واتساب</label>
                <input
                  id="phone"
                  name="phone"
                  required
                  inputMode="tel"
                  placeholder="01xxxxxxxxx"
                  pattern="01[0-9]{9}"
                  title="رقم موبايل مصري 11 رقم يبدأ بـ 01"
                  className="field"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="governorate" className="mb-1.5 block text-sm font-extrabold">المحافظة</label>
                <select
                  id="governorate"
                  value={governorate}
                  onChange={(e) => setGovernorate(e.target.value)}
                  required
                  className="field"
                >
                  <option value="">اختار المحافظة</option>
                  {rates.map((r) => (
                    <option key={r.governorate} value={r.governorate}>
                      {r.governorate} (+{r.fee} ج.م شحن)
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className="mb-1.5 block text-sm font-extrabold">العنوان بالتفصيل</label>
                <textarea id="address" name="address" required rows={2} className="field" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="notes" className="mb-1.5 block text-sm font-extrabold">
                  ملاحظات <span className="font-normal text-muted">(اختياري)</span>
                </label>
                <textarea id="notes" name="notes" rows={2} className="field" />
              </div>
            </div>
          </div>

          <div className="block-card p-5">
            <fieldset>
              <legend className="font-display text-xl font-extrabold">طريقة الدفع</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPayment('COD')}
                  aria-pressed={payment === 'COD'}
                  className={`flex items-center gap-3 rounded-2xl border-[3px] border-ink p-4 text-right font-extrabold transition-colors ${
                    payment === 'COD' ? 'bg-butter shadow-block' : 'bg-white hover:bg-brand-soft'
                  }`}
                >
                  <CashIcon className="h-6 w-6 shrink-0" />
                  <span>
                    الدفع عند الاستلام
                    <span className="block text-xs font-normal text-muted">تدفع لما يوصلك الأوردر</span>
                  </span>
                  {payment === 'COD' && <CheckIcon className="mr-auto h-5 w-5" />}
                </button>
                <button
                  type="button"
                  disabled={walletDisabled}
                  onClick={() => setPayment('VODAFONE_CASH')}
                  aria-pressed={payment === 'VODAFONE_CASH'}
                  className={`flex items-center gap-3 rounded-2xl border-[3px] border-ink p-4 text-right font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                    payment === 'VODAFONE_CASH' ? 'bg-pink shadow-block' : 'bg-white hover:bg-brand-soft'
                  }`}
                >
                  <WalletIcon className="h-6 w-6 shrink-0" />
                  <span>
                    فودافون كاش
                    <span className="block text-xs font-normal text-muted">
                      {walletDisabled ? 'متوقف حاليًا' : 'تحويل + إثبات التحويل'}
                    </span>
                  </span>
                  {payment === 'VODAFONE_CASH' && <CheckIcon className="mr-auto h-5 w-5" />}
                </button>
              </div>
            </fieldset>

            {payment === 'VODAFONE_CASH' && (
              <div className="mt-4 rounded-2xl border-[3px] border-ink bg-brand-soft p-4 text-sm">
                <p className="font-extrabold">
                  حوّل المبلغ على: {settings?.vodafone_cash_number || '—'}
                </p>
                <p className="mt-1 text-muted">بعد التحويل ارفع صورة الإثبات (سكرين شوت التحويل).</p>
                <label className="btn-ghost mt-3 cursor-pointer py-2 text-sm">
                  <UploadIcon className="h-4 w-4" />
                  {proof ? proof.name : 'اختار صورة الإثبات'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProof(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <aside className="block-card p-5 lg:sticky lg:top-28">
          <h2 className="font-display text-xl font-extrabold">ملخص الطلب</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.variantId} className="flex justify-between gap-2">
                <span className="text-muted">
                  {i.name} <span className="text-xs">×{i.quantity}</span>
                </span>
                <span className="font-bold">{i.unit_price * i.quantity} ج.م</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 border-t-[3px] border-dashed border-ink/20 pt-4 text-sm">
            <div className="flex justify-between"><span>المنتجات</span><span>{subtotal} ج.م</span></div>
            <div className="flex justify-between">
              <span>الشحن</span>
              <span>{governorate ? `${shipping} ج.م` : 'يتحدد بالمحافظة'}</span>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t-[3px] border-ink pt-3 text-lg font-extrabold">
            <span>الإجمالي</span>
            <span className="font-display text-2xl text-brand">{subtotal + shipping} ج.م</span>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-xl border-2 border-red-300 bg-red-50 p-3 text-sm font-bold text-red-700">
              {error}
            </p>
          )}

          <button disabled={submitting} className="btn-primary mt-5 w-full disabled:opacity-50">
            {submitting ? 'بيتم إرسال الطلب…' : 'تأكيد الطلب'}
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            بتأكيد الطلب أنت موافق إننا نكلمك على واتساب لتأكيد الأوردر.
          </p>
        </aside>
      </form>
    </section>
  )
}
