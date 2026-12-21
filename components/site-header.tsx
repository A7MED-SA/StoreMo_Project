'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useCart } from '@/lib/store/cart'
import { CartIcon } from '@/components/icons'

export function SiteHeader() {
  const count = useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0))
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  return (
    <header className="sticky top-0 z-40">
      <div className="overflow-hidden border-b-[3px] border-ink bg-lime py-1">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap px-4 text-xs font-extrabold text-ink">
          {[0, 1].map((i) => (
            <span key={i} className="flex gap-8">
              <span>شحن لكل محافظات مصر</span>
              <span>★</span>
              <span>دفع عند الاستلام</span>
              <span>★</span>
              <span>فودافون كاش</span>
              <span>★</span>
              <span>اطلب وتابع على واتساب</span>
              <span>★</span>
            </span>
          ))}
        </div>
      </div>

      <div className="border-b-[3px] border-ink bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex items-center gap-2" aria-label="Store Mo - الرئيسية">
            <span className="grid h-10 w-10 place-items-center rounded-xl border-[3px] border-ink bg-butter font-display text-xl font-extrabold shadow-block">
              S
            </span>
            <span className="font-display text-2xl font-extrabold leading-none">
              Store<span className="text-brand">Mo</span>
            </span>
          </Link>

          <nav className="flex items-center gap-1 text-sm font-extrabold sm:gap-2">
            <Link href="/" className="rounded-full px-3 py-2 transition-colors hover:bg-brand-soft">
              الرئيسية
            </Link>
            <Link href="/products" className="rounded-full px-3 py-2 transition-colors hover:bg-brand-soft">
              المنتجات
            </Link>
            <Link
              href="/cart"
              className="relative flex items-center gap-1.5 rounded-full border-[3px] border-ink bg-brand px-3 py-1.5 text-white shadow-block transition-colors hover:bg-brand/90"
            >
              <CartIcon className="h-4 w-4" />
              <span className="hidden sm:inline">السلة</span>
              {mounted && count > 0 && (
                <span className="absolute -top-2 -left-2 grid h-6 min-w-6 place-items-center rounded-full border-[3px] border-ink bg-lime px-1 text-[11px] font-extrabold text-ink">
                  {count}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
