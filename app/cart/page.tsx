'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cartSubtotal } from '@/lib/domain/totals'
import { useCart } from '@/lib/store/cart'

export default function CartPage() {
  const { items, remove, setQty } = useCart()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) return <p className="p-10 text-muted">بيحمّل…</p>

  if (items.length === 0) {
    return (
      <div className="p-16 text-center">
        <p className="text-xl font-bold">السلة فاضية</p>
        <Link href="/products" className="mt-4 inline-block rounded-full bg-brand px-6 py-3 font-bold text-white">
          اتصفح المنتجات
        </Link>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">السلة</h1>

      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.variantId} className="flex items-center gap-4 rounded-2xl border border-brand/10 bg-white p-4">
            <div className="h-20 w-16 overflow-hidden rounded-xl bg-brand-soft">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-2xl">👕</div>
              )}
            </div>
            <div className="flex-1">
              <p className="font-bold">{item.name}</p>
              <p className="text-sm text-muted">{item.color} / {item.size}</p>
              <p className="font-bold text-brand">{item.unit_price} ج.م</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-brand/20 px-2 py-1">
              <button onClick={() => setQty(item.variantId, item.quantity - 1)} className="px-2 font-bold">−</button>
              <span className="w-6 text-center">{item.quantity}</span>
              <button onClick={() => setQty(item.variantId, item.quantity + 1)} className="px-2 font-bold">+</button>
            </div>
            <button onClick={() => remove(item.variantId)} className="text-sm text-red-600">حذف</button>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl bg-brand-soft p-5">
        <div className="flex items-center justify-between text-lg font-extrabold">
          <span>الإجمالي الفرعي</span>
          <span className="text-brand">{cartSubtotal(items)} ج.م</span>
        </div>
        <p className="mt-1 text-sm text-muted">الشحن بيتحدد حسب المحافظة في صفحة الطلب.</p>
        <Link
          href="/checkout"
          className="mt-4 block rounded-full bg-brand py-3 text-center font-bold text-white hover:bg-brand/90"
        >
          إتمام الطلب
        </Link>
      </div>
    </section>
  )
}
