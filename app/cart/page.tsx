'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { cartSubtotal } from '@/lib/domain/totals'
import { useCart } from '@/lib/store/cart'
import { ArrowLeftIcon, CartIcon, MinusIcon, PlusIcon, ShirtIcon, TrashIcon } from '@/components/icons'

export default function CartPage() {
  const { items, remove, setQty } = useCart()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="block-card-flat h-64 animate-pulse bg-brand-soft/60" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="block-card p-10">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border-[3px] border-ink bg-butter">
            <CartIcon className="h-8 w-8" />
          </span>
          <p className="mt-4 font-display text-2xl font-extrabold">السلة فاضية</p>
          <p className="mt-2 text-muted">لسه ماختارتش حاجة؟ ابدأ من المنتجات.</p>
          <Link href="/products" className="btn-primary mt-6">
            اتصفح المنتجات
            <ArrowLeftIcon className="h-5 w-5" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl font-extrabold">السلة</h1>
        <span className="chip bg-white">{items.length} منتج</span>
      </div>

      <div className="mt-6 space-y-4">
        {items.map((item) => (
          <div key={item.variantId} className="block-card flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border-[3px] border-ink bg-sky">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center">
                  <ShirtIcon className="h-8 w-8 text-ink/35" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-bold">{item.name}</p>
              <p className="mt-0.5 text-sm text-muted">
                {item.color} / مقاس {item.size}
              </p>
              <p className="mt-1 font-display text-lg font-extrabold text-brand">{item.unit_price} ج.م</p>
            </div>

            <div className="flex items-center gap-1 rounded-full border-[3px] border-ink bg-white p-1">
              <button
                onClick={() => setQty(item.variantId, item.quantity - 1)}
                aria-label="تقليل الكمية"
                className="grid h-7 w-7 place-items-center rounded-full hover:bg-brand-soft"
              >
                <MinusIcon className="h-4 w-4" />
              </button>
              <span className="w-7 text-center font-extrabold">{item.quantity}</span>
              <button
                onClick={() => setQty(item.variantId, item.quantity + 1)}
                aria-label="زيادة الكمية"
                className="grid h-7 w-7 place-items-center rounded-full hover:bg-brand-soft"
              >
                <PlusIcon className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => remove(item.variantId)}
              aria-label={`حذف ${item.name} من السلة`}
              className="grid h-10 w-10 place-items-center rounded-full border-[3px] border-ink bg-white text-accent transition-colors hover:bg-accent hover:text-white"
            >
              <TrashIcon className="h-5 w-5" />
            </button>
          </div>
        ))}
      </div>

      <div className="block-card mt-8 bg-brand-soft p-5">
        <div className="flex items-center justify-between text-lg font-extrabold">
          <span>الإجمالي الفرعي</span>
          <span className="font-display text-2xl text-brand">{cartSubtotal(items)} ج.م</span>
        </div>
        <p className="mt-1 text-sm text-muted">الشحن بيتحدد حسب المحافظة في صفحة الطلب.</p>
        <Link href="/checkout" className="btn-primary mt-4 w-full">
          إتمام الطلب
          <ArrowLeftIcon className="h-5 w-5" />
        </Link>
        <Link href="/products" className="mt-3 block text-center text-sm font-extrabold underline underline-offset-4">
          أو كمّل تسوق
        </Link>
      </div>
    </section>
  )
}
